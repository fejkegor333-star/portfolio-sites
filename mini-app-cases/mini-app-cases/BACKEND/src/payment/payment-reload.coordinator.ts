import { Injectable, Logger } from '@nestjs/common';
import { PaymentCredentialsService } from 'src/shared/services/payment-credentials.service';
import { BotService } from 'src/shared/services/bot.service';
import { NowpaymentService } from './services/nowpayment.service';
import { TonService } from './services/ton.service';
import { CryptoBotService } from './services/cryptobot.service';

/** После сохранения секретов в БД — перечитать конфиг и пересобрать клиентов */
@Injectable()
export class PaymentReloadCoordinator {
  private readonly logger = new Logger(PaymentReloadCoordinator.name);

  constructor(
    private readonly creds: PaymentCredentialsService,
    private readonly nowpayment: NowpaymentService,
    private readonly ton: TonService,
    private readonly crypto: CryptoBotService,
    private readonly bot: BotService,
  ) {}

  async reloadAll(): Promise<void> {
    await this.creds.refresh();
    this.nowpayment.rebuildHttpClient();
    this.ton.rebuildClient();
    this.crypto.rebuildClient();
    await this.bot.relaunchFromCredentials();
    this.logger.log('Payment integrations reloaded');
  }
}
