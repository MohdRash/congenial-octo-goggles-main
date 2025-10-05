
import { createContext } from 'react';
import { User } from '../types';

interface UserContextType {
  currentUser: User | null;
}

export const UserContext = createContext<UserContextType>({
  currentUser: null,
});
