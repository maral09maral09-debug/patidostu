import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phoneNumber?: string;
  bio?: string;
  createdAt: Timestamp;
}

export interface PetListing {
  id: string;
  ownerId: string;
  name: string;
  type: 'Kedi' | 'Köpek' | 'Kuş' | 'Tavşan' | 'Diğer';
  breed: string;
  age?: string;
  gender?: 'Erkek' | 'Dişi';
  description?: string;
  images?: string[];
  city: string;
  status: 'Müsait' | 'Sahiplendirildi';
  createdAt: Timestamp;
}

export interface ChatRoom {
  id: string;
  petId: string;
  participants: string[];
  lastMessage?: string;
  updatedAt: Timestamp;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: Timestamp;
}
