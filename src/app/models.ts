export interface Profile {
  name: string;
  roles: string[];
  summary: string;
  email: string;
  phone: string;
  location: string;
  photo: string;
  linkedin: string;
  github: string;
  upwork: string;
}
export interface Stat { value: number; suffix: string; label: string }
export interface SkillGroup { group: string; items: string[] }
export interface Job { company: string; role: string; place: string; period: string; points: string[] }
export interface Education { school: string; degree: string; period: string; note: string }
export interface Project {
  id: string;
  title: string;
  role: string;
  description: string;
  details: string;
  tags: string[];
  category: string;
  images: string[];
  link: string;
}
export interface Message { id: string; name: string; email: string; message: string; createdAt: number }
export interface Portfolio {
  profile: Profile;
  stats: Stat[];
  skills: SkillGroup[];
  experience: Job[];
  education: Education;
  projects: Project[];
}
