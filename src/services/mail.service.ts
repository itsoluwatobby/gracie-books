import axios from "axios";

type SendEmailPayload = {
  to: string;
  subject: string;
  html: string;
};

// Generic email dispatch via the audio-book-server backend (Resend).
class MailService {
  public async sendEmail(payload: SendEmailPayload): Promise<void> {
    await axios.post(
      `${import.meta.env.VITE_BACKEND_BASE_URL}/mail/send`,
      payload,
      { headers: { "x-api-key": import.meta.env.VITE_BACKEND_API_KEY } },
    );
  };
}

export const mailService = new MailService();
