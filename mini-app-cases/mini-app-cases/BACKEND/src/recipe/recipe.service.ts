import { HttpException, Injectable, Logger } from '@nestjs/common';
import { Level, Prisma, Rarity } from '@prisma/client';
import { PrismaService } from 'src/shared/services/prisma.service';

const VALUE_BY_LEVEL: Record<Level, number> = {
  L0: 0,
  L1: 0,
  L2: 0,
  L3: 0,
  L4: 0,
  L5: 1,
  L6: 2,
  L7: 4,
  L8: 8,
  L9: 16,
  L10: 32,
};

function isRecipeRarity(r: Rarity): boolean {
  return (
    r === Rarity.COMMON ||
    r === Rarity.RARE ||
    r === Rarity.EPIC ||
    r === Rarity.LEGENDARY
  );
}

@Injectable()
export class RecipeService {
  private readonly logger = new Logger(RecipeService.name);
  constructor(private prisma: PrismaService) {}

  async listMyRecipes(userId: string) {
    await this.prisma.ensureConnected();
    const recipes = await this.prisma.recipe.findMany({
      where: { userId },
      include: { gift: true },
      orderBy: [{ createdAt: 'desc' }],
    });
    return { recipes };
  }

  async useRecipe(params: {
    userId: string;
    recipeId: string;
    contributions: Array<{ itemId: string; quantity: number }>;
  }) {
    await this.prisma.ensureConnected();
    const { userId, recipeId, contributions } = params;

    if (!contributions || contributions.length === 0) {
      throw new HttpException('Укажите карты для рецепта', 400);
    }

    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      include: { gift: true },
    });
    if (!recipe || recipe.userId !== userId) {
      throw new HttpException('Рецепт не найден', 404);
    }
    if (!isRecipeRarity(recipe.rarity)) {
      // защита от будущих ошибок данных
      throw new HttpException('Рецепты недоступны для этой редкости', 400);
    }

    // Комиссия = 20% от стоимости L10 этой редкости.
    const price = await this.prisma.price.findUnique({
      where: {
        level_rarity: { level: Level.L10, rarity: recipe.rarity },
      },
      select: { price: true },
    });
    if (!price) {
      throw new HttpException(
        'Комиссия недоступна: не настроена стоимость L10 для этой редкости',
        500,
      );
    }

    const commissionUsd = price.price.mul(new Prisma.Decimal(0.2));

    // Загружаем все item-строки и проверяем правила.
    const ids = contributions.map((c) => c.itemId);
    const items = await this.prisma.item.findMany({
      where: { userId, id: { in: ids } },
      include: { gift: true },
    });

    if (items.length !== ids.length) {
      throw new HttpException('Не все карты найдены в инвентаре', 400);
    }

    const byId = new Map(items.map((it) => [it.id, it]));

    let totalValue = 0;
    for (const c of contributions) {
      const it = byId.get(c.itemId);
      if (!it) throw new HttpException('Карта не найдена', 400);
      if (c.quantity < 1) throw new HttpException('Некорректное количество', 400);
      if (it.quantity < c.quantity) {
        throw new HttpException('Недостаточно карт выбранного типа', 400);
      }
      if (!it.isTradeable) {
        throw new HttpException('В рецептах можно использовать только торгуемые карты', 400);
      }
      if (it.giftId !== recipe.giftId) {
        throw new HttpException('Все карты в рецепте должны быть одного типа, как в рецепте', 400);
      }
      if (it.gift.rarity !== recipe.rarity) {
        throw new HttpException('Редкость карты не совпадает с рецептом', 400);
      }
      if (
        it.level !== Level.L5 &&
        it.level !== Level.L6 &&
        it.level !== Level.L7 &&
        it.level !== Level.L8 &&
        it.level !== Level.L9
      ) {
        throw new HttpException('Для рецепта подходят только уровни L5–L9', 400);
      }
      totalValue += VALUE_BY_LEVEL[it.level] * c.quantity;
    }

    if (totalValue !== 16) {
      throw new HttpException('Суммарная ценность карт должна быть ровно 16', 400);
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { balance: true },
      });
      if (!user) throw new HttpException('User not found', 404);
      if (user.balance.lt(commissionUsd)) {
        throw new HttpException('Недостаточно средств для комиссии', 400);
      }

      await tx.user.update({
        where: { id: userId },
        data: { balance: { decrement: commissionUsd } },
      });

      // списываем карты
      for (const c of contributions) {
        const it = byId.get(c.itemId)!;
        if (it.quantity === c.quantity) {
          await tx.item.delete({ where: { id: it.id } });
        } else {
          await tx.item.update({
            where: { id: it.id },
            data: { quantity: { decrement: c.quantity } },
          });
        }
      }

      // удаляем рецепт (использование одноразовое)
      await tx.recipe.delete({ where: { id: recipe.id } });

      // выдаём L10, NT (isTradeable=false)
      const received = await tx.item.upsert({
        where: {
          userId_giftId_level_isTradeable: {
            userId,
            giftId: recipe.giftId,
            level: Level.L10,
            isTradeable: false,
          },
        },
        create: {
          userId,
          giftId: recipe.giftId,
          level: Level.L10,
          isTradeable: false,
          quantity: 1,
        },
        update: {
          quantity: { increment: 1 },
        },
        include: { gift: true },
      });

      const u2 = await tx.user.findUnique({
        where: { id: userId },
        select: { balance: true },
      });

      return { received, balance: u2!.balance.toNumber() };
    });

    return {
      success: true,
      commissionUsd: commissionUsd.toNumber(),
      balance: result.balance,
      received: {
        id: result.received.id,
        name: result.received.gift.name,
        rarity: result.received.gift.rarity,
        level: String(result.received.level),
        url: result.received.gift.url,
        isTradeable: result.received.isTradeable,
        quantity: result.received.quantity,
      },
    };
  }
}

