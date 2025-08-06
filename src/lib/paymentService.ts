// Payment service for handling payment API calls
export interface PaymentRequest {
  plan: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;

}

export interface PaymentResponse {
  success: boolean;
  paymentSessionId?: string;
  orderId?: string; // For order tracking
  paymentId?: string; // Unique payment identifier
}

export class PaymentService {
  private baseUrl: string;
  private paymentEndpoint: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://api.yourdomain.com';
    this.paymentEndpoint = import.meta.env.VITE_PAYMENT_ENDPOINT || '/payments/process';
    this.apiKey = import.meta.env.VITE_PAYMENT_API_KEY || '';
  }

  async processPayment(paymentData: PaymentRequest): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}${this.paymentEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'X-API-Key': this.apiKey,
        },
        body: JSON.stringify({
          ...paymentData,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Payment API error: ${response.status} ${response.statusText}`);
      }

      const result: PaymentResponse = await response.json();
      return result;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw new Error(
        error instanceof Error 
          ? `Payment failed: ${error.message}`
          : 'Payment processing failed. Please try again.'
      );
    }
  }

}

export const paymentService = new PaymentService();
