// ===== EDIT THIS FILE to update your portfolio =====
window.PROFILE = {
  name: "Stephen Aurelius",
  roles: ["Software Engineer", "Backend Developer", "Integration Specialist", "Network Automation Engineer"],
  summary:
    "Versatile Software Engineer with 5+ years across fintech, network automation, and enterprise systems. I build scalable banking apps, automate network systems, and support global ERP operations.",
  email: "stepph09@gmail.com",
  phone: "+62-822-9885-8187",
  location: "Singapore",
  photo: "photo.png", // optional: put your picture next to index.html with this name
  links: {
    linkedin: "https://www.linkedin.com/in/stephenaurelius/",
    github: "https://github.com/stephenaurelius",
    upwork: "https://www.upwork.com/freelancers/YOUR-PROFILE", // TODO: replace
  },
  stats: [
    { value: 5, suffix: "+", label: "Years experience" },
    { value: 1, suffix: "M+", label: "Banking app users" },
    { value: 60, suffix: "%", label: "Less downtime" },
    { value: 40, suffix: "%", label: "Less manual ops" },
  ],
};

window.SKILLS = [
  { group: "Languages & Frameworks", items: ["Java", "Python", "JavaScript", "TypeScript", "Angular"] },
  { group: "Backend", items: ["Node.js", "Spring MVC", "Spring Boot"] },
  { group: "Databases", items: ["Oracle SQL", "MySQL"] },
  { group: "DevOps & Tools", items: ["Git", "Docker", "Postman"] },
  { group: "Network Automation", items: ["NSO", "YANG"] },
  { group: "ERP & Integration", items: ["Dynamics AX 2009", "Dynamics 365", "MuleSoft", "Salesforce"] },
];

window.EXPERIENCE = [
  {
    company: "TD Williamson", role: "Software Engineer", place: "Singapore", period: "04/2024 – present",
    points: [
      "Single-handedly integrated Salesforce and Dynamics 365 using MuleSoft for real-time, cross-unit data flow.",
      "Contributed to AX-to-D365 migration, ensuring smooth data transition and business continuity.",
      "Maintained Dynamics AX 2009 across global regions (FEAP, NA, WE, Norway), improving reliability.",
      "Built automation scripts for AX 2009 batch jobs, cutting manual overhead by 30%.",
    ],
  },
  {
    company: "Data Ductus", role: "Software Engineer", place: "Singapore", period: "01/2022 – 03/2024",
    points: [
      "Delivered high-performance network automation with NSO and YANG models.",
      "Integrated 3rd-party tools to boost scalability and reduce manual operations by 40%.",
      "Led code reviews to standardize practices and improve maintainability.",
      "Took part in solution design and architecture reviews for client deployments.",
    ],
  },
  {
    company: "Wirecard Technologies Indonesia", role: "Software Engineer", place: "Indonesia", period: "05/2019 – 12/2021",
    points: [
      "Built core banking features (online payments, transfer scheduling, receipts) used by 1M+ users.",
      "Resolved critical production issues, cutting service downtime by up to 60%.",
      "Added backend logging and monitoring, improving issue traceability by 50%.",
      "Mentored junior engineers on secure coding and deployment flows.",
    ],
  },
];

window.EDUCATION = { school: "President University", degree: "Bachelor of Science", period: "2016 – 2020", note: "GPA 3.25" };

// Default projects. You can also add more from the page itself with the "+ Add project" button
// (those are saved in your browser only). To make them permanent, add them here.
window.PROJECTS = [
  {
    title: "Affin Bank Project",
    role: "Software Engineer",
    description:
      "Enhanced and developed new features for an internet banking web application: online payments, receipts, transfer schedules and more.",
    tags: ["Java", "Spring MVC", "Hibernate", "SQL", "JavaScript"],
    image: "", link: "",
    category: "Fintech",
  },
  {
    title: "MuleSoft Integrations",
    role: "ERP Developer",
    description:
      "Integrated Salesforce and Dynamics 365 for real-time, cross-unit data flow. Contributed to AX-to-D365 migration and automated AX 2009 batch jobs (-30% manual workload).",
    tags: ["MuleSoft", "API Integration", "Dynamics 365", "Salesforce", "Dynamics ERP"],
    image: "", link: "",
    category: "Integration",
  },
  {
    title: "NSO Web Portal",
    role: "Software Engineer",
    description:
      "Network automation portal on Cisco NSO and YANG models with Camunda workflow integration. Reduced manual operations by 40%.",
    tags: ["Angular", "Angular Material", "AngularJS", "Java", "Network Software"],
    image: "", link: "",
    category: "Network",
  },
];
