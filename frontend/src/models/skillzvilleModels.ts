export type SkillCategory =
  | 'Coding & Tech'
  | 'Design & Creative'
  | 'Music & Audio'
  | 'Languages'
  | 'Business & Marketing'
  | 'Lifestyle & Wellness'
  | 'Academics & Tutoring';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ListingType = 'offer' | 'request';
export type SkillStatus = 'available' | 'pending' | 'matched';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Coding & Tech',
  'Design & Creative',
  'Music & Audio',
  'Languages',
  'Business & Marketing',
  'Lifestyle & Wellness',
  'Academics & Tutoring'
];

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  password?: string;
  bio: string;
  joinedDate: string;
}

export interface SkillItem {
  skillId: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  title: string;
  skillName: string;
  category: SkillCategory;
  skillLevel: SkillLevel;
  listingType: ListingType;
  estimatedHours: number;
  description: string;
  status: SkillStatus;
  createdDate: string;
  requestedByUserId?: string | null;
  requestedByName?: string | null;
  requestedByEmail?: string | null;
}

export interface SkillzvilleSeedData {
  users: UserProfile[];
  skills: SkillItem[];
}