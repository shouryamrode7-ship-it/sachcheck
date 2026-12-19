export const RULES = [
  {
    id: 'advance_fee', weight: 40,
    patterns: [
      /(pay|deposit|send|transfer|submit)[^.]{0,40}(fee|fees|charge|charges|insurance)[^.]{0,40}(before|to release|to receive|to get|to unlock|to activate|to process)/i,
      /(processing|registration|insurance|verification|activation|file) (fee|fees|charge|charges)[^.]{0,40}(before|prior to|in advance)/i,
      /(pehle|advance)[^.]{0,20}(fee|fees|paise|payment|charges?)/i,
      /(fee|fees|charges?)[^.]{0,15}jama/i,
      /(processing|registration|insurance|verification) (fee|fees|charges?)[^.]{0,15}(bhej|jama|do\b|dena|dijiye|pay)/i,
      /प्रोसेसिंग\s*(फीस|फ़ीस|शुल्क)/,
      /(फीस|फ़ीस|शुल्क)[^।]{0,20}जमा/,
      /(पहले|एडवांस)[^।]{0,20}(फीस|फ़ीस|शुल्क|पैसे|भुगतान)/,
    ],
  },
  {
    id: 'secret_request', weight: 60, negatable: true,
    patterns: [
      /(share|send|tell|give|enter|provide)[^.]{0,30}\b(otp|pin|cvv|password)\b/i,
      /\b(otp|pin|cvv|password)\b[^.]{0,30}(share|send|tell|give)/i,
      /(ओटीपी|पिन|सीवीवी|पासवर्ड)[^।]{0,30}(बताएं|बताएँ|बताये|भेजें|शेयर|दें)/,
      /(बताएं|बताएँ|भेजें|शेयर)[^।]{0,30}(ओटीपी|पिन|सीवीवी|पासवर्ड)/,
    ],
  },
  {
    id: 'remote_access', weight: 60,
    patterns: [/(anydesk|teamviewer|quicksupport|rustdesk|aweray)/i],
  },
  {
    id: 'threats', weight: 35,
    patterns: [
      /(inform|message|call|send)[^.]{0,30}(all )?(your )?(contacts?|family|friends|relatives)/i,
      /(legal action|police case|arrest|court notice|defame|morph)/i,
      /(contacts? ko|sabko|rishtedar)[^.]{0,30}(bhej|bata|message)/i,
      /(कॉन्टैक्ट|संपर्क|रिश्तेदार|परिवार)[^।]{0,30}(भेज|बता|मैसेज)/,
      /(पुलिस|कानूनी कार्रवाई|गिरफ्तार)/,
    ],
  },
  {
    id: 'sensitive_docs', weight: 35, negatable: true,
    patterns: [
      /(share|send|upload|give|whatsapp)[^.]{0,40}(aadhaar|aadhar|pan (card|photo)|\bpan\b|passport|selfie|bank statement)/i,
      /(aadhaar|aadhar|आधार|पैन)[^।.]{0,40}(whatsapp|व्हाट्सएप|भेज|share|send)/i,
    ],
  },
  {
    id: 'app_install', weight: 30, negatable: true,
    safeContext: /play ?store|प्ले ?स्टोर/i,
    patterns: [
      /(install|download)[^.]{0,40}(app|apk)/i,
      /\.apk\b/i,
      /(ऐप|एप|app)\s*(डाउनलोड|इंस्टॉल)/i,
    ],
  },
  {
    id: 'too_good', weight: 25,
    patterns: [
      /(100%|guaranteed|instant|pre[- ]?approved)[^.]{0,30}(approv|loan|disburs)/i,
      /(no|without)\s+(cibil|credit (score|check)|documents?|income proof|collateral|kyc)/i,
      /(approved|loan)[^.]{0,20}(in|within)\s+(\d+|five|two)\s*(minutes?|mins?|seconds?)/i,
      /(bina|without)\s+(cibil|document|documents|guarantor)/i,
      /(turant|instant)\s+loan/i,
      /(बिना|नो)\s*(सिबिल|दस्तावे|डॉक्यूमेंट|गारंटी)/,
      /(100\s*%|गारंटीड|पक्का)[^।]{0,20}(लोन|मंजूर)/,
      /(तुरंत|इंस्टेंट)\s*लोन/,
    ],
  },
  {
    id: 'urgency', weight: 20,
    patterns: [
      /(today only|only today|last (chance|day|date)|hurry|expir(es?|ing) (today|soon|in)|limited (time|offer|slots?)|act now|immediately|right now|within \d+ (minutes?|mins?|hours?)|offer (ends|valid)|don'?t miss)/i,
      /(aaj hi|aakhri mauka|jaldi|turant|abhi apply|offer khatam)/i,
      /(आज ही|अंतिम मौका|जल्दी|तुरंत|सीमित\s*(समय|ऑफर)|ऑफर\s*(खत्म|समाप्त))/,
    ],
  },
  {
    id: 'fake_authority', weight: 15,
    patterns: [
      /rbi[- ]?(approved|registered|certified|authorized)/i,
      /(government|govt)[- ]?(approved|scheme)/i,
      /(आरबीआई|सरकार)[^।]{0,15}(अप्रूव|मान्य|पंजीकृत)/,
    ],
  },
  {
    id: 'unsolicited_offer', weight: 15,
    patterns: [
      /(you('| a)re|you have been)\s+(eligible|selected|pre[- ]?approved|approved)/i,
      /congratulations?/i,
      /(badhai|aap (select|eligible))/i,
      /(बधाई|आप\s*(चुने|पात्र))/,
    ],
  },
]