import { env, tokenEnums } from '@/utils/enums.ts'
import { getToken } from '@/utils/token.ts'

import { templete } from './template.ts'

const product = 'Product name'

export async function welcome(_id: string) {
  const verifyToken = await getToken({ _id }, tokenEnums.verifyToken)
  const verificationUrl = `${env.FRONTEND_URL}/auth/verify?token=${verifyToken}`

  return {
    subject: `Welcome to ${product}`,
    html: templete({
      headStyle: `
.welcome-message {
  margin-bottom: 30px;
}
.welcome-message h2 {
  color: #1f2937;
  font-size: 24px;
  margin-bottom: 16px;
  font-weight: 600;
}
.welcome-message p {
  color: #6b7280;
  font-size: 16px;
  margin-bottom: 16px;
}`,
      content: `
<div class="welcome-message">
  <h2>Welcome to Our Family! 🎉</h2>
  <p>Dear Valued Member,</p>
  <p>We're absolutely delighted to welcome you to ${product}! Thank you for choosing us.</p>
</div>

<div style="text-align: center;">
  <a href="${verificationUrl}" class="cta-button" target="_blank">Verify Email</a>
</div>
`,
    }),
  }
}
