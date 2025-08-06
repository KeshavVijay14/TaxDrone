import { useCart } from "@/context/cartContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { SignedIn, useUser } from "@clerk/clerk-react";
import { Trash, CreditCard } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { paymentService, PaymentRequest } from "@/lib/paymentService";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { load } from '@cashfreepayments/cashfree-js';

const Checkout = () => {
  const { cart, clearCart, removeFromCart } = useCart();
  const navigate = useNavigate();
  const { user } = useUser(); // Get user details from Clerk
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const total = cart.reduce((sum, plan) => sum + Number(plan.price), 0);

  const handlePayment = async () => {
    if (!user || cart.length === 0) {
      toast({
        title: "Error",
        description: "Please ensure you're logged in and have items in your cart.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // const paymentData: PaymentRequest = {
      //   plan: cart.map(plan => plan.name).join(', '), // Combine plan names if multiple
      //   customerEmail: user.primaryEmailAddress?.emailAddress || "",
      //   customerName: user.fullName || "User",
      //   customerPhone: user.primaryPhoneNumber?.phoneNumber,
      // };

      const paymentData: PaymentRequest = {
        plan: "basic",
        customerId: "7859ihduf8u493",
        customerEmail: "harsh@gmail.com",
        customerName: "User",
        customerPhone: "+916377442450",
      };


      // Use mock payment for development - replace with actual payment in production
      const response = await paymentService.processPayment(paymentData);
      // For production, use: await paymentService.processPayment(paymentData);

      if (response.success) {

        // Validate paymentSessionId before proceeding
        if (!response.paymentSessionId) {
          console.error("No paymentSessionId received from payment service");
          toast({
            title: "Payment Error",
            description: "Invalid payment session. Please try again.",
            variant: "destructive",
          });
          return;
        }


        try {
          // Load Cashfree SDK
          const cashfree = await load({
            mode: "sandbox" //or production
          });
          
          let checkoutOptions = {
            paymentSessionId: response.paymentSessionId,
            redirectTarget: "_self", // This should redirect in the same tab
          };
          
          
          // Method 1: Try with await
          try {
            const checkoutResult = await cashfree.checkout(checkoutOptions);
            
            // If checkout doesn't redirect automatically, handle the result
            if (checkoutResult && checkoutResult.error) {
              console.error("Checkout error:", checkoutResult.error);
              toast({
                title: "Checkout Failed",
                description: checkoutResult.error.message || "Payment checkout failed",
                variant: "destructive",
              });
            }
          } catch (checkoutError) {
            console.error("Checkout await error:", checkoutError);
            
            // Method 2: Try without await (fire and forget)
            cashfree.checkout(checkoutOptions);
            
            // Give it some time to process
            setTimeout(() => {
            }, 1000);
          }
          
        } catch (sdkError) {
          console.error("Cashfree SDK error:", sdkError);
          toast({
            title: "Payment SDK Error",
            description: "Failed to initialize payment. Please try again.",
            variant: "destructive",
          });
        }
      } else {
        throw new Error("Payment failed");
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        title: "Payment Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SignedIn>
      <Navbar />
      <div className="max-w-3xl my-20 mx-auto p-6 md:p-8 bg-white dark:bg-gray-900 shadow-lg rounded-lg">
        <h2 className="text-3xl font-bold mb-6 text-center">Checkout</h2>

        {/* User Information */}
        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-6 flex items-center gap-4">
          {user?.imageUrl && (
            <img src={user.imageUrl} alt="User Profile" className="w-12 h-12 rounded-full" />
          )}
          <div>
            <p className="text-lg font-semibold">{user?.fullName || "User"}</p>
            <p className="text-gray-600">{user?.primaryEmailAddress?.emailAddress || "No Email"}</p>
            {user?.primaryPhoneNumber && (
              <p className="text-gray-600">{user.primaryPhoneNumber.phoneNumber}</p>
            )}
          </div>
        </div>

        {cart.length === 0 ? (
          <p className="text-gray-600 text-center">Your cart is empty.</p>
        ) : (
          <>
            {/* Cart Items */}
            <ul className="space-y-4 mb-6">
              {cart.map((plan, index) => (
                <li
                  key={index}
                  className="flex justify-between items-center bg-gray-100 dark:bg-gray-800 p-4 rounded-lg"
                >
                  <div>
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    <p className="text-gray-600">${plan.price} / month</p>
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => removeFromCart(plan.name)}
                  >
                    <Trash className="w-5 h-5" />
                  </Button>
                </li>
              ))}
            </ul>

            {/* Total & Actions */}
            <div className="flex justify-between items-center text-lg font-semibold mb-6">
              <span>Total:</span>
              <span className="text-primary">${total}</span>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full md:w-1/2 flex items-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Complete Purchase
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/cart")}
                disabled={isProcessing}
                className="w-full md:w-1/2"
              >
                Back to Cart
              </Button>
            </div>
          </>
        )}
      </div>
      <Footer />
    </SignedIn>
  );
};

export default Checkout;
