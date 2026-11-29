export interface Author {
  id: string;
  name: string;
  bio: string | null;
  birthDate: string | null;
  deathDate: string | null;
  photoUrl: string | null;
}

export interface AuthorWork {
  id: string;
  title: string;
  coverUrl: string | null;
}
