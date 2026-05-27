import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 12);

  await prisma.user.upsert({
    where: { email: "admin@chinonso.me" },
    update: {},
    create: {
      email: "admin@chinonso.me",
      password: hashedPassword,
      name: "Chinonso Daniel",
      role: "SUPER_ADMIN",
    },
  });

  const defaultSettings = [
    { key: "siteTitle", value: "Chinonso Daniel" },
    { key: "siteTagline", value: "Faith. Industry. Legacy." },
    { key: "heroHeadline", value: "Faith. Industry. Legacy." },
    {
      key: "heroSubtext",
      value:
        "Founder of SonsHub Media. A decade building the Nigerian gospel music industry — managing artists, writing books, and building platforms that outlast the moment.",
    },
    { key: "aboutHeadline", value: "Built on faith, moved by purpose." },
    {
      key: "aboutBody",
      value:
        "Okafor Chinonso Daniel is the founder of SonsHub Media Ltd, a gospel music label and media company based in Abuja, Nigeria.",
    },
    { key: "contactEmail", value: "hello@chinonso.me" },
    { key: "smtpHost", value: "" },
    { key: "smtpPort", value: "587" },
    { key: "smtpUser", value: "noreply@chinonso.me" },
    { key: "smtpPassword", value: "" },
    { key: "paystackPublicKey", value: "" },
    { key: "bankName", value: "" },
    { key: "bankAccountName", value: "" },
    { key: "bankAccountNumber", value: "" },
    { key: "twitterUrl", value: "" },
    { key: "instagramUrl", value: "" },
    { key: "linkedinUrl", value: "" },
    { key: "facebookUrl", value: "" },
    { key: "emailFrom", value: "Chinonso Daniel" },
    { key: "emailReplyTo", value: "hello@chinonso.me" },
    { key: "orderEmailSubject", value: "Your download:" },
    { key: "contactNotifyEmail", value: "" },
    { key: "downloadTokenExpiry", value: "48" },
    { key: "downloadMaxAttempts", value: "3" },
    {
      key: "bankTransferInstructions",
      value:
        "Transfer the exact amount shown. Use your email address as the payment narration/reference to speed up verification.",
    },
    {
      key: "siteDescription",
      value:
        "Gospel music executive, founder of SonsHub Media, artist manager, web developer, and author. Based in Abuja, Nigeria.",
    },
    { key: "ogImageUrl", value: "" },
    { key: "googleAnalyticsId", value: "" },
    { key: "maintenanceMode", value: "false" },
    { key: "welcomeImageSrc", value: "" },
    { key: "heroImageSrc", value: "" },
    { key: "aboutImageSrc", value: "" },
    {
      key: "footerTagline",
      value: "Gospel music executive, founder, author. Based in Abuja, Nigeria.",
    },
    { key: "copyrightName", value: "Okafor Chinonso Daniel" },
  ];

  for (const setting of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("✓ Database seeded successfully");
  console.log("✓ Admin login: admin@chinonso.me / admin123");
  console.log("⚠ Change the admin password immediately after first login");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
