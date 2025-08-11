import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Download, FileText } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface PaymentData {
  transactionId: string;
  amount: string;
  currency: string;
  sessionId: string;
  status: string;
  paymentMethod: string;
}

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);

  useEffect(() => {
    // Extract payment data from URL parameters
    const transactionId = searchParams.get('transactionId');
    const amount = searchParams.get('amount');
    const currency = searchParams.get('currency') || 'USD';
    const sessionId = searchParams.get('sessionId');
    const status = searchParams.get('status') || 'completed';
    const paymentMethod = searchParams.get('paymentMethod') || 'card';

    if (transactionId) {
      setPaymentData({
        transactionId,
        amount: amount || '0',
        currency,
        sessionId: sessionId || '',
        status,
        paymentMethod
      });
    }
  }, [searchParams]);

  const handleDownloadReceipt = () => {
    // Implement receipt download logic here
    console.log('Downloading receipt for transaction:', paymentData?.transactionId);
    
    // Mock download - replace with actual implementation
    const receiptData = `
Payment Receipt
Transaction ID: ${paymentData?.transactionId}
Amount: ${paymentData?.amount} ${paymentData?.currency}
Status: ${paymentData?.status}
Payment Method: ${paymentData?.paymentMethod}
Date: ${new Date().toLocaleString()}
    `;
    
    const blob = new Blob([receiptData], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${paymentData?.transactionId}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  if (!paymentData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Loading payment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="max-w-2xl mx-auto py-20 px-6">
        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl text-green-600 dark:text-green-400">
              Payment Successful!
            </CardTitle>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Your payment has been processed successfully
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Payment Details */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
              <h3 className="font-semibold text-lg mb-3">Payment Details</h3>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Transaction ID:</span>
                  <p className="font-mono font-medium">{paymentData.transactionId}</p>
                </div>
                
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Amount:</span>
                  <p className="font-semibold">${paymentData.amount} {paymentData.currency}</p>
                </div>
                
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Status:</span>
                  <p className="capitalize font-medium text-green-600">{paymentData.status}</p>
                </div>
                
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Payment Method:</span>
                  <p className="capitalize">{paymentData.paymentMethod}</p>
                </div>
                
                {paymentData.sessionId && (
                  <div className="col-span-2">
                    <span className="text-gray-600 dark:text-gray-400">Session ID:</span>
                    <p className="font-mono text-xs">{paymentData.sessionId}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleDownloadReceipt}
                className="flex-1 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Receipt
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => navigate("/")}
                className="flex-1 flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Back to Home
              </Button>
            </div>

            {/* Additional Information */}
            <div className="text-center text-sm text-gray-600 dark:text-gray-400 border-t pt-4">
              <p>A confirmation email has been sent to your registered email address.</p>
              <p className="mt-1">If you have any questions, please contact our support team.</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
};

export default PaymentSuccess;
