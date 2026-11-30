export type Rect = { x: number; y: number; w: number; h: number };
export type Room = { code: string; floor: number; short: string; rect: Rect };
export type Place = { code: string; name: string; floor: number; directions: string };
export type PublicDeptFull = {
  id: string; name: string; counter: string; floor: number;
  room: string | null; directions: string | null;
};
export type Doctor = {
  id: string; department_id: string; name: string; qualification: string; timing: string;
};
export type Issued = {
  label: string; department: string; counter: string; floor: number;
  room: string | null; priority: boolean; ahead: number;
};

export const FLOOR_NAMES = ["Ground floor", "Floor 1", "Floor 2"];

const W = 90;
const H = 80;
const col = (i: number) => 20 + i * 95;
const room = (code: string, floor: number, short: string, row: "top" | "bottom", i: number): Room => ({
  code, floor, short, rect: { x: col(i), y: row === "top" ? 20 : 160, w: W, h: H },
});

// Walking from the entrance/lift (left end), "top" rooms are on your LEFT, "bottom" rooms on your RIGHT.
export const ROOMS: Room[] = [
  room("101", 0, "Gen. Medicine", "top", 0),
  room("102", 0, "Pediatrics", "top", 1),
  room("103", 0, "Dental", "top", 2),
  room("ER", 0, "Emergency", "top", 3),
  room("PH", 0, "Pharmacy", "bottom", 0),
  room("HD", 0, "Help Desk", "bottom", 1),
  room("LAB", 0, "Lab & X-ray", "bottom", 2),
  room("WH", 0, "Waiting Hall", "bottom", 3),
  room("104", 1, "Orthopedics", "top", 0),
  room("105", 1, "Gynecology", "top", 1),
  room("106", 1, "ENT", "top", 2),
  room("107", 1, "Ophthalmology", "top", 3),
  room("201", 2, "Cardiology", "top", 0),
  room("202", 2, "Dermatology", "top", 1),
];

export const PLACES: Place[] = [
  { code: "HD", name: "Help Desk & Registration", floor: 0,
    directions: "From the main entrance walk straight. The Help Desk is the second door on your right. Staff can register you, print your token and guide you." },
  { code: "ER", name: "Emergency / Casualty", floor: 0,
    directions: "Open 24 hours. Walk straight along the corridor; Emergency is the fourth door on your left. Ambulances use a separate side entrance. In a life-threatening emergency call 108 or 112." },
  { code: "PH", name: "Pharmacy", floor: 0,
    directions: "From the main entrance walk straight. The Pharmacy is the first door on your right." },
  { code: "LAB", name: "Lab & X-ray", floor: 0,
    directions: "From the main entrance walk straight. Lab & X-ray is the third door on your right." },
  { code: "WH", name: "Waiting Hall (TV display)", floor: 0,
    directions: "From the main entrance walk straight. The Waiting Hall is the fourth door on your right. Watch the TV for your token." },
];