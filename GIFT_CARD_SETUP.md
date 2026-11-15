# Gift card payment setup

1. Generate a 32-byte encryption key: `openssl rand -hex 32`.
2. Add the generated 64-character hexadecimal value to your local environment as `GIFT_CARD_ENCRYPTION_KEY`. Add the same variable to the production environment before deploying. Do not commit the actual key.
3. Apply the new Prisma migration with `npx prisma migrate deploy`, then regenerate the client with `npx prisma generate`.
4. In Admin, open Deposit Methods and create a Gift Card method. Set the brand name, a unique symbol, the card currency in the Network/Currency field (for example USD), the conversion rate percentage, and the face-value limits.
5. This first release accepts USD-denominated gift cards only. A conversion rate of 80 means a $100 face-value card is credited as $80. For checkout, the converted value must cover the order total. Any value above the order total is credited to the user's wallet only after admin approval.

Gift card codes and PINs are encrypted with AES-256-GCM. Ordinary user and admin list APIs do not return the encrypted fields. Admins can reveal the credentials through the dedicated authenticated route, and each reveal is recorded in the activity log. Rejected submissions release the duplicate-code lock so the customer can resubmit the card.

Gift card submissions are rate-limited to five attempts per user per 24-hour window across both wallet deposits and checkout.

Keep this encryption key stable. Replacing it without decrypting and re-encrypting existing records will make previously submitted gift card credentials unreadable.
