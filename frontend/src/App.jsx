import { useState } from "react";
import "./App.css";

function App() {
  const [status, setStatus] = useState("");

  function loadRazorpayScript() {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => {
        resolve(true);
      };

      script.onerror = () => {
        resolve(false);
      };

      document.body.appendChild(script);
    });
  }

  async function handlePayment() {
    setStatus("Loading Razorpay Checkout...");

    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      setStatus("Failed to load Razorpay. Check internet connection.");
      return;
    }

    const orderResponse = await fetch("http://localhost:5001/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const orderData = await orderResponse.json();

    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: "Avijit Course Academy",
      description: "React + Razorpay Mini Course",
      order_id: orderData.orderId,

      handler: async function (response) {
        setStatus("Verifying payment...");

        const verifyResponse = await fetch("http://localhost:5001/verify-payment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(response),
        });

        const verifyData = await verifyResponse.json();

        if (verifyData.success) {
          setStatus("✅ Payment successful! Course unlocked.");
        } else {
          setStatus("❌ Payment verification failed.");
        }
      },

      prefill: {
        name: "Avijit Roy",
        email: "avijit@example.com",
        contact: "9999999999",
      },

      theme: {
        color: "#2563eb",
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  }

  return (
    <div className="page">
      <div className="card">
        <h1>React + Razorpay Course</h1>

        <p className="price">₹499</p>

        <p className="description">
          Learn how payment checkout works using React, Express, and Razorpay.
        </p>

        <button onClick={handlePayment}>Buy Course</button>

        {status && <p className="status">{status}</p>}
      </div>
    </div>
  );
}

export default App;