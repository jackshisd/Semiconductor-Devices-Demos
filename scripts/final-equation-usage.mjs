// IDs match the final edition before sorting into reading order. Each list records
// formulas applied to a problem, including standard rearrangements.
const sources = {
  'HW1 P1–P3: temperature, Fermi–Dirac, and equilibrium concentrations': [
    2, 7, 8, 9, 16, 18, 19, 20, 21, 25,
  ],
  'HW1 P4–P5: drift, mean free path, and resistance': [
    6, 21, 22, 23, 24, 25, 34, 35, 36, 39, 40,
  ],
  'HW2 P1–P3: optical injection, illuminated bar, and quasi-Fermi levels': [
    21, 24, 25, 28, 43, 53, 54, 55, 56, 59, 61, 62, 63, 64, 66, 74, 75,
  ],
  'HW2 P4: Schottky diagrams at equilibrium and under bias': [83, 84, 85, 86, 87, 88, 89],
  'HW3 P1: abrupt PN junction electrostatics': [47, 77, 78, 79, 92, 96, 97, 98, 99, 100, 102, 103, 105, 106],
  'HW3 P2 and P4: injected minority carriers, current profiles, and stored charge': [
    24, 25, 46, 62, 68, 69, 115, 116, 120, 122, 123, 124, 125, 126, 127, 128, 129,
    130, 131, 139, 140, 141, 142,
  ],
  'HW3 P3 and P5: Schottky C–V extraction and PN small-signal response': [
    81, 82, 91, 92, 95, 96, 107, 109, 110, 111, 114, 121, 143, 145, 146, 147, 148, 150, 151,
  ],
  'HW4 P1–P2: reverse recovery, forward restart, and illuminated diode': [
    117, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 178, 179, 180,
  ],
  'HW4 P3: n-body MOS band diagrams and gate-voltage accounting': [
    83, 189, 192, 193, 194, 195, 196, 197, 198, 200, 201, 202, 204, 205, 213, 216, 219,
  ],
  'HW5 P1–P2: MOS threshold and silicon sheet charge': [
    189, 190, 192, 193, 194, 195, 198, 199, 204, 205, 206, 207, 208, 209, 210,
    213, 214, 215, 216, 219, 220, 221, 222, 223,
  ],
  'HW5 P3–P4: MOS C–V, oxide thickness, and threshold adjustment': [
    189, 192, 214, 219, 224, 225, 226, 227, 230, 232, 234, 235, 236, 238,
  ],
  'HW6 P1–P2: MOSFET resistance, carrier density, and long-channel I–V': [
    189, 192, 199, 215, 219, 220, 221, 226, 243, 244, 245, 246, 247, 248, 249,
    251, 253, 254, 255, 259, 275,
  ],
  'HW6 P3–P4: subthreshold swing and velocity saturation': [
    226, 243, 251, 262, 263, 264, 265, 266, 298, 300, 304,
  ],
  'Winter 2026 Midterm 1 public preview, Q1: ionization and freeze-out': [
    2, 7, 16, 17, 21, 22, 24, 30, 31, 33,
  ],
  'Winter 2019 Midterm 2 Q1 and Q5: field, doping, and PN electrostatics': [
    47, 77, 78, 79, 92, 93, 94, 95, 96, 98, 100, 102, 104, 105, 113,
  ],
  'Winter 2019 Midterm 2 Q2: MOS band diagrams and flat band': [
    192, 193, 196, 197, 199, 200, 201, 202, 204, 205, 215, 216,
  ],
  'Winter 2019 Midterm 2 Q3–Q4: diode profiles, capacitance, and turnoff': [
    62, 68, 69, 107, 115, 116, 124, 125, 126, 127, 128, 139, 140, 142, 145, 147, 156, 158,
  ],
  'Generated Practice Midterm 2 Q1–Q2: abrupt junction and n-body MOS': [
    77, 78, 79, 92, 95, 98, 102, 103, 104, 189, 192, 193, 194, 195, 198, 200, 201,
    204, 205, 206, 207, 211, 212, 213, 214, 216, 219, 220, 222, 223,
  ],
  'Generated Practice Midterm 2 Q3–Q5: diode recovery, photodiode, and NMOS': [
    62, 68, 69, 107, 115, 116, 122, 123, 124, 125, 126, 127, 128, 129, 140, 142,
    145, 147, 156, 157, 158, 178, 180, 181, 182, 219, 221, 225, 226, 227, 230, 232,
    236, 240, 241, 243, 253, 254, 255,
  ],
  'Winter 2024 final example Q1–Q3: scaling, diode I–V, and MOSFET output': [
    117, 118, 119, 186, 236, 243, 253, 254, 255, 262, 276, 280, 282, 288, 291, 292,
    294, 295, 298, 300, 302, 305, 315,
  ],
  'Winter 2024 final example Q4–Q7: PMOS, avalanche, donor traps, and gate–drain bias': [
    7, 92, 95, 96, 100, 107, 138, 189, 213, 219, 225, 226, 227, 240, 241, 243, 251,
    253, 254, 255, 309, 310, 311, 312,
  ],
  'Generated cumulative practice final Q1–Q4: illumination, junction, recovery, and MOS C–V': [
    7, 21, 22, 23, 24, 30, 39, 53, 54, 55, 62, 67, 69, 78, 81, 83, 85, 92, 95, 100,
    102, 103, 104, 107, 139, 140, 142, 145, 146, 147, 156, 157, 158, 189, 192, 198,
    213, 214, 219, 220, 225, 226, 227, 228, 229, 230, 309, 310, 311,
  ],
  'Generated cumulative practice final Q5–Q7: MOSFET regions, scaling, and optoelectronics': [
    178, 181, 182, 183, 186, 240, 241, 243, 251, 253, 254, 255, 262, 265, 266, 267,
    276, 277, 278, 291, 295, 298, 300, 304,
  ],
  'Previously worked Lecture 13 gate-depletion example': [189, 192, 199, 215, 237, 320],
  'Generated cumulative practice final B Q5: channel charge at source and drain': [252],
  'Region decisions in the Winter 2024 final example and the generated practice exams': [321],
  'Worked NMOS output-family problem: knee ratios, plateau ratios, and half-knee check': [322],
};

export const usedFinalEquations = new Set(Object.values(sources).flat());

// Yellow emphasizes governing equations and common solution steps. Stars
// still record narrower shortcuts, worked values, and alternate forms.
export const highlightedFinalEquations = new Set([
  // Carrier statistics, transport, and continuity
  7, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 28, 30, 31,
  34, 36, 39, 40, 43, 46, 47, 53, 54, 55, 56, 61, 62, 63, 64, 66,
  68, 69, 74, 75, 77, 78, 79,
  // Metal contacts, PN junctions, and recovery
  81, 83, 84, 85, 86, 91, 92, 94, 95, 96, 98, 100, 102, 103, 104,
  106, 107, 109, 111, 114, 115, 116, 117, 119, 122, 123, 124, 125, 126, 127,
  128, 140, 141, 142, 143, 145, 147, 153, 154, 155, 157, 158, 162, 309,
  // Optical devices and MOS capacitor electrostatics
  178, 179, 181, 182, 183, 186, 189, 192, 193, 194, 195, 198, 199, 201,
  206, 207, 210, 213, 214, 215, 216, 219, 220, 221, 222, 223, 225, 226,
  227, 228, 229, 232, 234, 236, 237, 238, 310, 311, 315, 320,
  // MOSFET current, scaling, and short-channel behavior
  243, 244, 245, 246, 247, 249, 251, 252, 253, 254, 255, 321,
  262, 264, 265, 266, 267, 276, 277, 278, 288, 291, 292, 295, 298, 300, 302, 304, 305, 322,
]);
