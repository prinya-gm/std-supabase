export interface Student {
  sid: number;
  sname: string | null;
  phone: string | null;
  image: string | null;
  created_at: string;
}

export interface StudentInput {
  sid: number;
  sname: string;
  phone: string;
  image: string | null;
  imageFile?: Blob | null;
}

export interface StudentUpdateInput {
  sname: string;
  phone: string;
  image: string | null;
  imageFile?: Blob | null;
}
