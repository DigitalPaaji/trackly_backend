

import axios from "axios";
import "dotenv/config"



const sendNormalSms = async (mobile: string, otp: string) => {
  try {
const message = `Your mobile verification OTP code is ${otp}. Code valid for 10 minutes only, one time use. Please DO NOT share this OTP with anyone. Roost ZnaazT`;



   const response = await axios.get(
  "http://advance.thesmsworld.com/API/sms-api.php",
  {
    params: {
     msisdn: mobile,
     senderid: "OTPCLK",
     message,
     entity_id: "1201159401695236882",
     templateid: "1707171074032102685",
    auth: process.env.AUTHKEY_SMS,
    },
 
  }
);

    return {
      success: true,
      data: response.data,
    };

  } catch (error: any) {
    console.error(
      "Authkey Error:",
      error.response?.data || error.message
    );

    return {
      success: false,
      message: error.response?.data || error.message,
    };
  }
};

export default sendNormalSms;


