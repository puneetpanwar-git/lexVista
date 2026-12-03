/* ==========================================================
   LexVista – the only file you must edit to go live.
   Leave a value as "" and the site keeps showing the [CONFIRM] placeholder
   and hides the matching Call / WhatsApp button.
   ========================================================== */
window.SITE = {
  phone: "",            // e.g. "+919876543210"  (digits with country code)
  whatsapp: "",         // e.g. "919876543210"   (digits only, no +)
  email: "",            // e.g. "office@yourdomain.in"
  address: "",          // e.g. "Shop 12, Main Road, Laxmi Nagar, Delhi 110092"
  hours: "",            // e.g. "Mon–Sat, 10:00 am – 6:00 pm"
  mapUrl: "",           // Google Maps share link for "Get directions"

  /* Enquiry database + admin dashboard (free Supabase project, see README step 3).
     The anon key is MEANT to be public. It can only add enquiries; reading them
     needs the admin login. */
  supabaseUrl: "",      // e.g. "https://abcdxyz.supabase.co"
  supabaseKey: "",      // the "anon public" key from Supabase > Project Settings > API

  formEndpoint: "https://formsubmit.co/ajax/puneetpanwar17@gmail.com"      // optional backup: Formspree / Web3Forms URL, used only if Supabase is not set
};
