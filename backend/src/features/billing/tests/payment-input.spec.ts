import { AppValidationPipe } from '../../../shared/pipes/validation.pipe';
import { RecordPaymentDto } from '../dto/billing.dto';

describe('Payment amount boundary through the HTTP validation pipe', () => {
  const pipe = new AppValidationPipe();
  const validate = (amount: unknown) =>
    pipe.transform(
      { amount, method: 'cash' },
      { type: 'body', metatype: RecordPaymentDto },
    );

  it.each([1.5, '1.5', 0, -1, 1000000000000])(
    'rejects amount %s before decimal storage can round or overflow',
    async (amount) => {
      await expect(validate(amount)).rejects.toMatchObject({ code: 'SYS_002' });
    },
  );

  it.each([1500000, '1500000'])(
    'accepts whole VND from JSON or form data: %s',
    async (amount) => {
      await expect(validate(amount)).resolves.toMatchObject({
        amount: 1500000,
      });
    },
  );
});
