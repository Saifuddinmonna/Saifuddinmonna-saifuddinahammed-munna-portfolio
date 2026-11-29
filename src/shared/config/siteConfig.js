// One place for the public contact details used across the site.
// Change a value here and every page (About hero, About contact, ...) follows.

const siteConfig = {
  name: "Saifuddin Ahammed Munna",
  role: "Full Stack Web Developer",
  location: "Mymensingh, Bangladesh",

  // TODO: make sure this is your REAL, monitored email address.
  // "saifuddinmonna@email.com" (the value that was hard-coded before) looks like a placeholder.
  email: "saifuddinmonna@email.com",

  // International format without "+" or spaces. Used for the WhatsApp link only,
  // so the number is not printed as plain text on the page.
  whatsapp: "8801623361191",

  github: "https://github.com/Saifuddinmonna",
  portfolioRepo:
    "https://github.com/Saifuddinmonna/Saifuddinmonna-saifuddinahammed-munna-portfolio",
  liveSite: "https://saifuddinahammed-monna.web.app/",
  profileImage: "/profile.jpg",
  fallbackImage: "/android-chrome-512x512.png",
};

export const whatsappLink = (message = "Hello Saifuddin, I found your portfolio and would like to talk about a project.") =>
  `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;

export default siteConfig;
