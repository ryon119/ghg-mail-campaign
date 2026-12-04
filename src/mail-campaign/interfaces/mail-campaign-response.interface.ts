export interface CampaignResult {
  totalRecipients: number;
  successful: number;
  failed: number;
}

export interface MailCampaignResponse {
  status: 'success' | 'partial';
  message: string;
  data: CampaignResult;
}
