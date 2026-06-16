"use client";

import { useEffect, useState } from "react";
import {
  useAdminBanners,
  useCreateBanner,
  useUpdateBanner,
  useDeleteBanner,
} from "../../../hooks/useAdmin";
import { adminApi, type AppBannerRow } from "../../../lib/api/admin";
import {
  Loader2,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Link as LinkIcon,
  Upload,
} from "lucide-react";

function publicBaseUrl() {
  return (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/?$/, "");
}

function resolveAssetUrl(pathOrUrl: string | null | undefined) {
  if (!pathOrUrl) return "";
  if (pathOrUrl.startsWith("http")) return pathOrUrl;
  return `${publicBaseUrl()}${pathOrUrl}`;
}

function LottiePreview({
  bannerId,
  animationData,
}: {
  bannerId: string;
  animationData: unknown;
}) {
  useEffect(() => {
    if (!animationData) return;
    const container = document.getElementById(`lottie-${bannerId}`);
    if (container) {
      container.innerHTML = `
        <div style="width:100%;height:100%;min-height:72px;display:flex;align-items:center;justify-content:center;background:linear-gradient(45deg,#f0f0f0,#e8e8e8);border-radius:8px;font-size:11px;color:#666;">
          Lottie
        </div>`;
    }
  }, [animationData, bannerId]);
  return (
    <div id={`lottie-${bannerId}`} className="w-full h-full min-h-[72px]" />
  );
}

export default function BannersPage() {
  const { data: banners, isLoading, error, refetch } = useAdminBanners();
  const createMut = useCreateBanner();
  const updateMut = useUpdateBanner();
  const deleteMut = useDeleteBanner();

  const [name, setName] = useState("");
  const [lottieUrl, setLottieUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<Record<string, unknown>>({});

  const list = banners ?? [];

  useEffect(() => {
    list.forEach((b) => {
      if (preview[b.id] || !b.lottieUrl) return;
      fetch(b.lottieUrl)
        .then((r) => r.json())
        .then((json) => setPreview((p) => ({ ...p, [b.id]: json })))
        .catch(() => {});
    });
  }, [list, preview]);

  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const { path } = await adminApi.uploadBannerFile(file);
      setImageUrl(resolveAssetUrl(path));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setUploading(false);
    }
  };

  const add = async () => {
    const lot = lottieUrl.trim();
    const img = imageUrl.trim();
    if (!name.trim() || (!lot && !img)) {
      alert("Название и Lottie URL или картинка (файл) обязательны");
      return;
    }
    try {
      await createMut.mutateAsync({
        name: name.trim(),
        ...(lot ? { lottieUrl: lot } : {}),
        ...(img ? { imageUrl: img } : {}),
        isActive: false,
        sortOrder: list.length,
      });
      setName("");
      setLottieUrl("");
      setImageUrl("");
      refetch();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const toggleActive = async (b: AppBannerRow) => {
    try {
      await updateMut.mutateAsync({
        id: b.id,
        body: { isActive: !b.isActive },
      });
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const remove = async (b: AppBannerRow) => {
    if (!confirm(`Удалить баннер «${b.name}»?`)) return;
    try {
      await deleteMut.mutateAsync(b.id);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const saveOrder = async (b: AppBannerRow, sortOrder: number) => {
    try {
      await updateMut.mutateAsync({
        id: b.id,
        body: { sortOrder: Math.max(0, sortOrder) },
      });
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Баннеры
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Публичный список:{" "}
          <code className="text-xs bg-black/5 px-1 rounded">GET /api/banners</code>
          . Картинки отдаются с{" "}
          <code className="text-xs bg-black/5 px-1 rounded">/uploads/…</code>{" "}
          (тот же хост, что и API без суффикса /api).
        </p>
      </div>

      {error && (
        <p className="text-red-600 text-sm">{(error as Error).message}</p>
      )}

      <div
        className="rounded-xl border-2 p-4 space-y-3"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2 className="font-semibold text-sm">Новый баннер</h2>
        <input
          placeholder="Название"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-lg border-2"
          style={{ borderColor: "var(--border)" }}
        />
        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
          <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 cursor-pointer bg-purple-50 text-purple-900 font-semibold text-sm min-h-[44px] border-purple-200 hover:bg-purple-100">
            <Upload className="w-4 h-4 shrink-0" />
            {uploading ? "Загрузка…" : "Картинка с устройства"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              disabled={uploading}
              onChange={onPickImage}
            />
          </label>
          <span className="text-xs text-center sm:text-left" style={{ color: "var(--text-secondary)" }}>
            или укажите Lottie URL ниже (достаточно одного источника)
          </span>
        </div>
        {imageUrl ? (
          <div className="rounded-lg border overflow-hidden max-h-40 bg-black/5">
            <img
              src={imageUrl}
              alt="Превью"
              className="w-full h-full max-h-40 object-contain"
            />
          </div>
        ) : null}
        <input
          placeholder="URL JSON Lottie (необязательно, если есть картинка)"
          value={lottieUrl}
          onChange={(e) => setLottieUrl(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
          style={{ borderColor: "var(--border)" }}
        />
        <button
          type="button"
          onClick={add}
          disabled={createMut.isPending || uploading}
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-3 rounded-lg bg-purple-600 text-white min-h-[44px]"
        >
          {createMut.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Добавить
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        </div>
      ) : list.length === 0 ? (
        <p style={{ color: "var(--text-secondary)" }}>
          Пока нет баннеров — добавьте первый выше.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border-2 overflow-hidden flex flex-col"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: b.isActive ? "#10b981" : "var(--border)",
              }}
            >
              <div
                className="h-28 border-b-2 p-2 flex items-center justify-center bg-black/5"
                style={{ borderColor: "var(--border)" }}
              >
                {b.imageUrl ? (
                  <img
                    src={resolveAssetUrl(b.imageUrl)}
                    alt=""
                    className="max-h-24 w-full object-contain"
                  />
                ) : (
                  <LottiePreview
                    bannerId={b.id}
                    animationData={preview[b.id]}
                  />
                )}
              </div>
              <div className="p-3 flex-1 space-y-2">
                <p className="font-bold">{b.name}</p>
                {b.lottieUrl ? (
                  <a
                    href={b.lottieUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-purple-600 flex items-center gap-1 break-all"
                  >
                    <LinkIcon className="w-3 h-3 shrink-0" />
                    Lottie
                  </a>
                ) : null}
                {b.imageUrl ? (
                  <a
                    href={resolveAssetUrl(b.imageUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-purple-600 flex items-center gap-1 break-all"
                  >
                    <LinkIcon className="w-3 h-3 shrink-0" />
                    Картинка
                  </a>
                ) : null}
                <div className="flex flex-wrap gap-2 items-center">
                  <label className="text-xs flex items-center gap-1">
                    Порядок
                    <input
                      type="number"
                      min={0}
                      defaultValue={b.sortOrder}
                      key={`${b.id}-${b.sortOrder}`}
                      onBlur={(e) =>
                        saveOrder(b, parseInt(e.target.value, 10) || 0)
                      }
                      className="w-16 px-1 py-1 border rounded text-sm"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleActive(b)}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm min-h-[40px] ${
                      b.isActive
                        ? "bg-amber-100 text-amber-900"
                        : "bg-gray-100"
                    }`}
                  >
                    {b.isActive ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                    {b.isActive ? "Выкл" : "Вкл"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(b)}
                    className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm text-red-700 border border-red-200 min-h-[40px]"
                  >
                    <Trash2 className="w-4 h-4" />
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
        В клиент попадают только баннеры с «Вкл». Для картинок Mini App может
        показывать <code className="bg-black/5 px-1 rounded">imageUrl</code>, для
        Lottie — <code className="bg-black/5 px-1 rounded">lottieUrl</code>.
      </p>
    </div>
  );
}
