/* =====================================================================
   ROOT LAYOUT — Hifza Beauty Centre (Jahangirabad, Bhopal, MP)
   Retail & Wholesale Cosmetics · Makeup · Skincare · Jewellery · Perfumes
   ===================================================================== */

export const metadata = {
  title: "Hifza Beauty Centre | AI Review Generator",
  description:
    "Share your experience with Hifza Beauty Centre at Shop No. 114, Jahangirabad Market, near Bazaar Wali Masjid, Bhopal — retail & wholesale makeup products, Lakme, Maybelline, Nykaa, MAC, imported cosmetics, skincare, hair care, parlour products, imitation jewellery and perfumes since 2012.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#fdf6f7",
        }}
      >
        {children}
      </body>
    </html>
  );
}
