export interface PublicCampaignCounts {
  totalRecipients: number;
  successful: number;
  failed: number;
}

export interface ApiErrorBody {
  status: 'error';
  message: string;
  errors?: string[];
  data?: PublicCampaignCounts;
}
