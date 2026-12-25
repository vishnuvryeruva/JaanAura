export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'band';

export interface Exercise {
  id: string;
  name: string;
  muscles: string[];
  equipment: Equipment;
  /** Bodyweight movements log reps only; weight is optional added load. */
  bodyweight?: boolean;
  /** Reps are counted per leg / arm. */
  perSide?: boolean;
  formCues: string[];
  scienceTip: string;
}

export interface ExerciseSlot {
  id: string;
  primaryId: string;
  alternativeId: string;
  warmupSets: number;
  workingSets: number;
  repRange: [number, number];
  restSeconds: number;
  /** Reps in reserve to aim for on working sets. */
  rir: string;
  perSide?: boolean;
}

export interface WorkoutDay {
  id: string;
  name: string;
  shortName: string;
  focus: string;
  description: string;
  estimatedMinutes: number;
  suggestedWeekday: string;
  slots: ExerciseSlot[];
}

export const EXERCISES: Record<string, Exercise> = {
  // ── Upper body ────────────────────────────────────────────────────────────
  'lat-pulldown': {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscles: ['Lats', 'Upper back', 'Biceps'],
    equipment: 'cable',
    formCues: [
      'Grip just outside shoulder width, thumbs over the bar.',
      'Lean back ~15°, chest up toward the bar.',
      'Drive elbows down to your back pockets — not behind your neck.',
      'Control the bar up for 2 seconds until your arms are fully stretched.',
    ],
    scienceTip:
      'The lats are strongest when trained through a full stretch. Studies on long-length training show the stretched position drives more growth, so let the bar pull you all the way up on every rep.',
  },
  'band-pulldown': {
    id: 'band-pulldown',
    name: 'Kneeling Band Pulldown',
    muscles: ['Lats', 'Upper back'],
    equipment: 'band',
    formCues: [
      'Anchor a band high on a door; kneel facing it.',
      'Pull elbows down and in, squeezing your shoulder blades down.',
      'Pause for a second at the bottom, then return slowly.',
    ],
    scienceTip:
      'Bands give the most resistance where the lats are shortest. Pausing at the bottom builds the mind–muscle connection that research links to better back activation.',
  },
  'incline-db-press': {
    id: 'incline-db-press',
    name: 'Incline Dumbbell Press',
    muscles: ['Upper chest', 'Front delts', 'Triceps'],
    equipment: 'dumbbell',
    formCues: [
      'Set the bench to 30° — steeper shifts work to the shoulders.',
      'Shoulder blades pinched back and down, slight arch.',
      'Lower the dumbbells to chest level with elbows ~45° from your body.',
      'Press up and slightly in without clanking the bells together.',
    ],
    scienceTip:
      'A 30° incline maximises upper-chest fibre activation while keeping shoulder stress low. Dumbbells allow a deeper stretch than a barbell, which tends to produce more hypertrophy.',
  },
  'decline-pushup': {
    id: 'decline-pushup',
    name: 'Feet-Elevated Push-Up',
    muscles: ['Upper chest', 'Front delts', 'Triceps'],
    equipment: 'bodyweight',
    bodyweight: true,
    formCues: [
      'Feet on a sofa or step, hands slightly wider than shoulders.',
      'Squeeze glutes so your body stays one straight plank.',
      'Lower chest to the floor in 2 seconds, elbows at 45°.',
      'Too hard? Do regular or incline push-ups and build up.',
    ],
    scienceTip:
      'Raising the feet shifts more bodyweight onto the upper chest, mimicking an incline press. Taking push-ups close to failure builds muscle as effectively as weights in trained-beginner studies.',
  },
  'cable-row': {
    id: 'cable-row',
    name: 'Seated Cable Row',
    muscles: ['Mid back', 'Lats', 'Rear delts'],
    equipment: 'cable',
    formCues: [
      'Sit tall with a slight knee bend; neutral spine throughout.',
      'Lead with the elbows and squeeze shoulder blades together.',
      'Let the shoulders reach forward on the way back for a full stretch.',
    ],
    scienceTip:
      'Rows balance all the pressing you do and support good posture. Allowing the shoulder blades to protract at the end of each rep increases range of motion — and range of motion matters for growth.',
  },
  'db-row': {
    id: 'db-row',
    name: 'One-Arm Dumbbell Row',
    muscles: ['Lats', 'Mid back', 'Rear delts'],
    equipment: 'dumbbell',
    perSide: true,
    formCues: [
      'One hand and knee on a bench or chair, back flat.',
      'Pull the dumbbell toward your hip, not your armpit.',
      'Lower until you feel a stretch across your lats.',
    ],
    scienceTip:
      'Unilateral rows fix side-to-side imbalances and let you go heavier with less lower-back load. Pulling toward the hip biases the lats.',
  },
  'cable-lateral-raise': {
    id: 'cable-lateral-raise',
    name: 'Cable Lateral Raise',
    muscles: ['Side delts'],
    equipment: 'cable',
    perSide: true,
    formCues: [
      'Stand side-on to a low pulley, handle in the far hand.',
      'Raise out to the side to shoulder height, leading with the elbow.',
      'Lower slowly — fight the cable on the way down.',
    ],
    scienceTip:
      'Cables keep tension on the side delts at the bottom, where dumbbells go slack. Side delts create that toned, "capped" shoulder look and respond best to higher reps.',
  },
  'db-lateral-raise': {
    id: 'db-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscles: ['Side delts'],
    equipment: 'dumbbell',
    formCues: [
      'Slight forward lean, soft elbows.',
      'Raise to shoulder height, like pouring water from a jug.',
      'Use light weights — no swinging.',
    ],
    scienceTip:
      'The side delts are small and recover quickly, so 12–20 reps with strict form beats heavy swinging. Leaning forward slightly lines the movement up with the muscle fibres.',
  },
  'rope-pushdown': {
    id: 'rope-pushdown',
    name: 'Triceps Rope Pushdown',
    muscles: ['Triceps'],
    equipment: 'cable',
    formCues: [
      'Elbows pinned to your sides.',
      'Push down and spread the rope apart at the bottom.',
      'Return until forearms are just above parallel.',
    ],
    scienceTip:
      'Spreading the rope at the bottom fully shortens the triceps. Isolating the triceps adds to the work they already get from presses — great for firming the back of the arms.',
  },
  'overhead-db-extension': {
    id: 'overhead-db-extension',
    name: 'Overhead Dumbbell Triceps Extension',
    muscles: ['Triceps (long head)'],
    equipment: 'dumbbell',
    formCues: [
      'Hold one dumbbell overhead with both hands.',
      'Lower behind your head, elbows pointing forward.',
      'Extend fully without flaring the elbows.',
    ],
    scienceTip:
      'Overhead positions stretch the long head of the triceps. A 2023 study found overhead extensions grew the triceps ~40% more than pushdowns.',
  },
  'face-pull': {
    id: 'face-pull',
    name: 'Face Pull',
    muscles: ['Rear delts', 'Rotator cuff', 'Upper back'],
    equipment: 'cable',
    formCues: [
      'Rope at upper-chest height, thumbs pointing back.',
      'Pull toward your eyes, separating the rope ends.',
      'Finish with hands beside your ears like a double-bicep pose.',
    ],
    scienceTip:
      'Face pulls strengthen the rear delts and external rotators — the muscles that keep shoulders healthy and posture upright after long days at a desk.',
  },
  'band-pull-apart': {
    id: 'band-pull-apart',
    name: 'Band Pull-Apart',
    muscles: ['Rear delts', 'Upper back'],
    equipment: 'band',
    formCues: [
      'Hold a band at shoulder height, arms straight.',
      'Pull the band apart until it touches your chest.',
      'Control the return — don\u2019t let it snap back.',
    ],
    scienceTip:
      'A low-fatigue way to train the rear delts and mid-traps. High reps here improve shoulder health without eating into recovery.',
  },
  'machine-shoulder-press': {
    id: 'machine-shoulder-press',
    name: 'Machine Shoulder Press',
    muscles: ['Front delts', 'Side delts', 'Triceps'],
    equipment: 'machine',
    formCues: [
      'Seat height so handles start at shoulder level.',
      'Back flat against the pad, core braced.',
      'Press up without locking out hard; lower under control.',
    ],
    scienceTip:
      'Machines remove the balance demand so you can push closer to failure safely — perfect for building strength in the shoulders.',
  },
  'db-shoulder-press': {
    id: 'db-shoulder-press',
    name: 'Seated Dumbbell Shoulder Press',
    muscles: ['Front delts', 'Side delts', 'Triceps'],
    equipment: 'dumbbell',
    formCues: [
      'Sit upright, dumbbells at ear height, palms forward.',
      'Elbows slightly in front of your body.',
      'Press up in a slight arc; lower until elbows reach 90° or a bit below.',
    ],
    scienceTip:
      'Dumbbells let each side work independently and follow a natural path, which is kinder to the shoulder joint than a fixed barbell.',
  },
  'assisted-pullup': {
    id: 'assisted-pullup',
    name: 'Assisted Pull-Up',
    muscles: ['Lats', 'Upper back', 'Biceps'],
    equipment: 'machine',
    formCues: [
      'Log the assistance weight — lower numbers mean progress!',
      'Start from a dead hang with shoulders active.',
      'Pull chest to bar, elbows driving down.',
    ],
    scienceTip:
      'Pull-ups are one of the best upper-body strength builders. Gradually reducing assistance is progressive overload in reverse — your first unassisted pull-up is a huge milestone.',
  },
  'db-pullover': {
    id: 'db-pullover',
    name: 'Dumbbell Pullover',
    muscles: ['Lats', 'Chest', 'Serratus'],
    equipment: 'dumbbell',
    formCues: [
      'Lie across a bench or on the floor, one dumbbell held with both hands.',
      'Lower it behind your head with slightly bent elbows.',
      'Pull back over your chest using your lats.',
    ],
    scienceTip:
      'Pullovers load the lats in a deep overhead stretch, which makes them a strong home alternative when there\u2019s no pull-up bar.',
  },
  'flat-db-press': {
    id: 'flat-db-press',
    name: 'Flat Dumbbell Bench Press',
    muscles: ['Chest', 'Front delts', 'Triceps'],
    equipment: 'dumbbell',
    formCues: [
      'Feet planted, shoulder blades squeezed together.',
      'Lower until the dumbbells are level with your chest.',
      'Press up in a slight arc, keeping wrists stacked over elbows.',
    ],
    scienceTip:
      'Chest pressing strengthens the whole upper body and supports posture. A controlled 2–3 second lowering phase increases time under tension where muscle damage — and growth — happens.',
  },
  pushup: {
    id: 'pushup',
    name: 'Push-Up',
    muscles: ['Chest', 'Front delts', 'Triceps'],
    equipment: 'bodyweight',
    bodyweight: true,
    formCues: [
      'Hands under shoulders, body in a straight line.',
      'Lower until your chest nearly touches the floor.',
      'Use a bench or wall to make it easier while you build strength.',
    ],
    scienceTip:
      'Research shows push-ups taken close to failure build the same chest and triceps size as bench press at similar effort levels.',
  },
  'chest-supported-row': {
    id: 'chest-supported-row',
    name: 'Chest-Supported Row',
    muscles: ['Upper back', 'Lats', 'Rear delts'],
    equipment: 'machine',
    formCues: [
      'Chest firmly on the pad.',
      'Row with elbows ~45° from your body.',
      'Squeeze for a second, then stretch forward fully.',
    ],
    scienceTip:
      'The chest pad takes your lower back out of the equation, so all effort goes into the upper back muscles you want to train.',
  },
  'bent-over-db-row': {
    id: 'bent-over-db-row',
    name: 'Bent-Over Dumbbell Row',
    muscles: ['Upper back', 'Lats', 'Rear delts'],
    equipment: 'dumbbell',
    formCues: [
      'Hinge at the hips with a flat back, torso ~45°.',
      'Row both dumbbells toward your lower ribs.',
      'Keep your neck neutral — eyes on the floor ahead.',
    ],
    scienceTip:
      'Rowing builds the upper back muscles that pull your shoulders back, improving posture and making waist-to-shoulder proportions pop.',
  },
  'cable-curl': {
    id: 'cable-curl',
    name: 'Cable Biceps Curl',
    muscles: ['Biceps'],
    equipment: 'cable',
    formCues: [
      'Stand tall, elbows by your sides.',
      'Curl up, squeezing at the top.',
      'Lower slowly to a full stretch.',
    ],
    scienceTip:
      'Cables keep tension on the biceps through the full range. Arms recover fast, so 10–15 reps close to failure is the sweet spot.',
  },
  'db-curl': {
    id: 'db-curl',
    name: 'Alternating Dumbbell Curl',
    muscles: ['Biceps', 'Forearms'],
    equipment: 'dumbbell',
    formCues: [
      'Palms forward, elbows still.',
      'Curl one arm at a time, rotating the pinky up at the top.',
      'No swinging — slow on the way down.',
    ],
    scienceTip:
      'Supinating (rotating) the wrist at the top fully contracts the biceps, which both flexes the elbow and turns the palm up.',
  },
  'reverse-pec-deck': {
    id: 'reverse-pec-deck',
    name: 'Reverse Pec Deck',
    muscles: ['Rear delts', 'Upper back'],
    equipment: 'machine',
    formCues: [
      'Face the pad, handles at shoulder height.',
      'Sweep arms back in a wide arc, slight elbow bend.',
      'Think "push the handles away", not "squeeze the shoulder blades".',
    ],
    scienceTip:
      'The rear delts are often undertrained. Strong rear delts round out the shoulder from every angle and protect it during pressing.',
  },
  'db-reverse-fly': {
    id: 'db-reverse-fly',
    name: 'Bent-Over Dumbbell Reverse Fly',
    muscles: ['Rear delts', 'Upper back'],
    equipment: 'dumbbell',
    formCues: [
      'Hinge forward, light dumbbells hanging below your chest.',
      'Raise out to the sides with soft elbows.',
      'Pause at the top, lower slowly.',
    ],
    scienceTip:
      'Light weight and strict form beats heavy swinging for the rear delts. Aim for a strong pump in the back of the shoulders.',
  },

  // ── Lower body ────────────────────────────────────────────────────────────
  'hip-thrust': {
    id: 'hip-thrust',
    name: 'Barbell Hip Thrust',
    muscles: ['Glutes', 'Hamstrings'],
    equipment: 'barbell',
    formCues: [
      'Upper back on a bench, bar padded across your hips.',
      'Feet flat, shins vertical at the top.',
      'Tuck your chin and ribs, then drive hips up by squeezing your glutes.',
      'Hold the lockout for 1 second — don\u2019t arch your lower back.',
    ],
    scienceTip:
      'The hip thrust loads the glutes hardest at full hip extension, where squats barely challenge them. EMG studies show among the highest glute activation of any exercise.',
  },
  'db-hip-thrust': {
    id: 'db-hip-thrust',
    name: 'Dumbbell Hip Thrust',
    muscles: ['Glutes', 'Hamstrings'],
    equipment: 'dumbbell',
    formCues: [
      'Upper back on a sofa or bench, a heavy dumbbell on your hips.',
      'Drive through your heels and squeeze hard at the top.',
      'Pause for 2 seconds at lockout to make light weights count.',
    ],
    scienceTip:
      'With lighter home weights, longer pauses and higher reps (15–20) still drive glute growth — what matters most is getting close to failure.',
  },
  rdl: {
    id: 'rdl',
    name: 'Romanian Deadlift',
    muscles: ['Hamstrings', 'Glutes', 'Lower back'],
    equipment: 'barbell',
    formCues: [
      'Soft knees, push your hips straight back.',
      'Keep the bar dragging along your thighs.',
      'Lower until you feel a deep hamstring stretch (usually mid-shin).',
      'Squeeze glutes to stand tall — don\u2019t lean back.',
    ],
    scienceTip:
      'RDLs train the hamstrings and glutes in a long, stretched position — the type of loading most strongly linked to muscle growth in recent studies.',
  },
  'db-rdl': {
    id: 'db-rdl',
    name: 'Dumbbell Romanian Deadlift',
    muscles: ['Hamstrings', 'Glutes'],
    equipment: 'dumbbell',
    formCues: [
      'Dumbbells in front of your thighs, soft knees.',
      'Hinge back like closing a car door with your hips.',
      'Keep your back flat and dumbbells close to your legs.',
    ],
    scienceTip:
      'Same hinge pattern as the barbell version. Slow 3-second lowering makes moderate dumbbells very effective.',
  },
  'bulgarian-split-squat': {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    muscles: ['Glutes', 'Quads', 'Adductors'],
    equipment: 'dumbbell',
    perSide: true,
    formCues: [
      'Rear foot on a bench, front foot ~2 steps ahead.',
      'Lean your torso slightly forward to bias the glutes.',
      'Lower until your back knee nearly touches the floor.',
      'Drive through the whole front foot.',
    ],
    scienceTip:
      'A forward lean and a longer stance shift the work to the glutes. Single-leg training builds balance and fixes asymmetries between sides.',
  },
  'db-step-up': {
    id: 'db-step-up',
    name: 'Dumbbell Step-Up',
    muscles: ['Glutes', 'Quads'],
    equipment: 'dumbbell',
    perSide: true,
    formCues: [
      'Use a knee-height box or sturdy step.',
      'Push through the heel of the top leg; don\u2019t push off the bottom foot.',
      'Lower slowly back down.',
    ],
    scienceTip:
      'A high step increases hip flexion, which puts the glutes under more stretch and tension.',
  },
  'hip-abduction': {
    id: 'hip-abduction',
    name: 'Seated Hip Abduction',
    muscles: ['Glute medius', 'Upper glutes'],
    equipment: 'machine',
    formCues: [
      'Lean your torso forward slightly to target the upper glutes.',
      'Push the pads out as wide as possible.',
      'Control the pads back in — don\u2019t let them slam.',
    ],
    scienceTip:
      'The glute medius gives the hips their rounded, lifted shape and stabilises the knees. Leaning forward has been shown to increase upper-glute activation.',
  },
  'band-abduction': {
    id: 'band-abduction',
    name: 'Banded Hip Abduction',
    muscles: ['Glute medius', 'Upper glutes'],
    equipment: 'band',
    formCues: [
      'Mini-band just above the knees, sit on the edge of a chair.',
      'Push knees out against the band, pause, return slowly.',
      'Aim for a deep burn on the sides of your hips.',
    ],
    scienceTip:
      'Bands are perfect for the glute medius, which responds well to high reps and short rests.',
  },
  'lying-leg-curl': {
    id: 'lying-leg-curl',
    name: 'Lying Leg Curl',
    muscles: ['Hamstrings'],
    equipment: 'machine',
    formCues: [
      'Pad just above your heels, hips pressed into the bench.',
      'Curl up fully, then lower in 2–3 seconds.',
      'Point toes down slightly for more hamstring focus.',
    ],
    scienceTip:
      'Hamstrings have two jobs — hip extension and knee flexion. Leg curls train the knee-flexion role that RDLs miss.',
  },
  'sliding-leg-curl': {
    id: 'sliding-leg-curl',
    name: 'Sliding Leg Curl',
    muscles: ['Hamstrings', 'Glutes'],
    equipment: 'bodyweight',
    bodyweight: true,
    formCues: [
      'Lie on your back, heels on towels on a smooth floor.',
      'Lift hips into a bridge, then slide heels out and pull them back.',
      'Keep hips high the whole time.',
    ],
    scienceTip:
      'A home hamstring curl that also works the glutes isometrically. Slow eccentrics make it surprisingly tough.',
  },
  'cable-kickback': {
    id: 'cable-kickback',
    name: 'Cable Glute Kickback',
    muscles: ['Glutes'],
    equipment: 'cable',
    perSide: true,
    formCues: [
      'Ankle strap on, lean forward holding the machine.',
      'Kick back and slightly out, squeezing your glute.',
      'Don\u2019t arch your lower back to get extra range.',
    ],
    scienceTip:
      'An isolation finisher that lets you hammer the glutes with minimal fatigue to the rest of your body.',
  },
  'band-kickback': {
    id: 'band-kickback',
    name: 'Banded Glute Kickback',
    muscles: ['Glutes'],
    equipment: 'band',
    perSide: true,
    formCues: [
      'On all fours, band around both feet.',
      'Kick one leg back and up, squeezing at the top.',
      'Keep your core tight and back flat.',
    ],
    scienceTip:
      'Bands give peak tension at full hip extension — exactly where the glutes are strongest.',
  },
  'back-squat': {
    id: 'back-squat',
    name: 'Barbell Back Squat',
    muscles: ['Quads', 'Glutes', 'Adductors'],
    equipment: 'barbell',
    formCues: [
      'Bar on your upper back, feet shoulder-width, toes slightly out.',
      'Big breath in, brace your core.',
      'Sit down between your heels, knees tracking over toes.',
      'Go as deep as you can while keeping a neutral spine.',
    ],
    scienceTip:
      'Deep squats grow the glutes and quads more than half squats. It\u2019s a full-body strength builder that also improves bone density — especially valuable for women.',
  },
  'goblet-squat': {
    id: 'goblet-squat',
    name: 'Dumbbell Goblet Squat',
    muscles: ['Quads', 'Glutes'],
    equipment: 'dumbbell',
    formCues: [
      'Hold one dumbbell vertically at your chest.',
      'Elbows inside your knees at the bottom.',
      'Stay upright and squat as deep as comfortable.',
    ],
    scienceTip:
      'The front-loaded weight keeps you upright and teaches great squat mechanics. Elevate your heels on a book to target the quads more.',
  },
  'leg-press': {
    id: 'leg-press',
    name: 'Leg Press (high & wide feet)',
    muscles: ['Glutes', 'Quads', 'Adductors'],
    equipment: 'machine',
    formCues: [
      'Feet high and wide on the platform to bias the glutes.',
      'Lower until your knees are near your chest without your hips rolling up.',
      'Press through your heels.',
    ],
    scienceTip:
      'A stable machine lets you safely push close to failure with heavy loads. Higher foot placement increases hip flexion and glute involvement.',
  },
  'db-reverse-lunge': {
    id: 'db-reverse-lunge',
    name: 'Dumbbell Reverse Lunge',
    muscles: ['Glutes', 'Quads'],
    equipment: 'dumbbell',
    perSide: true,
    formCues: [
      'Step back into a lunge, front shin roughly vertical.',
      'Lower until your back knee nearly touches the floor.',
      'Drive through the front heel to stand.',
    ],
    scienceTip:
      'Reverse lunges are kinder on the knees than forward lunges and keep more emphasis on the front-leg glute.',
  },
  'back-extension': {
    id: 'back-extension',
    name: '45° Back Extension (glute-biased)',
    muscles: ['Glutes', 'Hamstrings'],
    equipment: 'machine',
    formCues: [
      'Pad just below your hip crease, feet turned out.',
      'Round your upper back slightly and tuck your chin.',
      'Lift by squeezing your glutes — stop when your body is straight.',
    ],
    scienceTip:
      'Rounding the upper back and turning the feet out shifts the work from the lower back to the glutes — an underrated glute builder.',
  },
  'single-leg-rdl': {
    id: 'single-leg-rdl',
    name: 'Single-Leg Dumbbell RDL',
    muscles: ['Glutes', 'Hamstrings'],
    equipment: 'dumbbell',
    perSide: true,
    formCues: [
      'Dumbbell in the opposite hand to the standing leg.',
      'Hinge forward as the free leg extends behind you.',
      'Keep hips square to the floor.',
    ],
    scienceTip:
      'Single-leg hinges double the load per leg without needing heavy weights, and build hip stability.',
  },
  'leg-extension': {
    id: 'leg-extension',
    name: 'Leg Extension',
    muscles: ['Quads'],
    equipment: 'machine',
    formCues: [
      'Knees lined up with the machine pivot.',
      'Extend fully and squeeze for a second.',
      'Lower slowly — 3 seconds down.',
    ],
    scienceTip:
      'Leg extensions are the only way to fully train the rectus femoris quad muscle, which squats undertrain.',
  },
  'sissy-squat': {
    id: 'sissy-squat',
    name: 'Assisted Sissy Squat',
    muscles: ['Quads'],
    equipment: 'bodyweight',
    bodyweight: true,
    formCues: [
      'Hold a doorframe for balance.',
      'Rise onto your toes and lean back as your knees travel forward.',
      'Go as deep as comfortable, then push back up.',
    ],
    scienceTip:
      'Knees travelling forward is safe and stretches the quads — this mimics a leg extension with only bodyweight.',
  },
  'seated-leg-curl': {
    id: 'seated-leg-curl',
    name: 'Seated Leg Curl',
    muscles: ['Hamstrings'],
    equipment: 'machine',
    formCues: [
      'Lean your torso forward slightly.',
      'Curl as far as you can, pause, then lower slowly.',
    ],
    scienceTip:
      'Seated curls train the hamstrings at longer muscle lengths than lying curls, and research found they produce more growth.',
  },
  'calf-raise': {
    id: 'calf-raise',
    name: 'Standing Calf Raise',
    muscles: ['Calves'],
    equipment: 'machine',
    formCues: [
      'Balls of your feet on the edge of the platform.',
      'Pause 2 seconds in the deep stretch at the bottom.',
      'Rise as high as possible onto your toes.',
    ],
    scienceTip:
      'Calves grow best from the stretched position — that bottom pause is where the magic happens.',
  },
  'single-leg-calf-raise': {
    id: 'single-leg-calf-raise',
    name: 'Single-Leg Calf Raise',
    muscles: ['Calves'],
    equipment: 'bodyweight',
    bodyweight: true,
    perSide: true,
    formCues: [
      'Stand on one foot on a step, holding a wall.',
      'Lower your heel below the step, pause, rise fully.',
      'Hold a dumbbell once bodyweight gets easy.',
    ],
    scienceTip:
      'Going single-leg doubles the load on each calf without any equipment.',
  },
  'knee-raise': {
    id: 'knee-raise',
    name: 'Hanging Knee Raise',
    muscles: ['Abs', 'Hip flexors'],
    equipment: 'bodyweight',
    bodyweight: true,
    formCues: [
      'Hang from a bar or use a captain\u2019s chair.',
      'Curl your pelvis up as your knees rise — don\u2019t just lift the legs.',
      'Lower slowly without swinging.',
    ],
    scienceTip:
      'Curling the pelvis (posterior tilt) is what actually works the lower abs. A strong core improves every lift.',
  },
  'dead-bug': {
    id: 'dead-bug',
    name: 'Dead Bug',
    muscles: ['Deep core', 'Abs'],
    equipment: 'bodyweight',
    bodyweight: true,
    formCues: [
      'Lie on your back, arms up, knees at 90°.',
      'Press your lower back into the floor.',
      'Extend opposite arm and leg slowly; alternate sides.',
    ],
    scienceTip:
      'Trains the core to resist movement — exactly what it does when you squat, deadlift, or carry groceries.',
  },
  'glute-bridge': {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    muscles: ['Glutes', 'Hamstrings'],
    equipment: 'bodyweight',
    bodyweight: true,
    formCues: [
      'Lie on your back, feet flat and hip-width apart, heels close to your hips.',
      'Tuck your ribs down and drive your hips up by squeezing your glutes.',
      'Pause for 2 seconds at the top; add a dumbbell on your hips when it gets easy.',
    ],
    scienceTip:
      'A floor-based hip thrust. Glute activation peaks at full hip extension, so the top pause matters more than the load while you build up.',
  },
  'cable-pull-through': {
    id: 'cable-pull-through',
    name: 'Cable Pull-Through',
    muscles: ['Glutes', 'Hamstrings'],
    equipment: 'cable',
    formCues: [
      'Face away from a low pulley with the rope between your legs.',
      'Hinge back with soft knees until you feel a hamstring stretch.',
      'Snap your hips forward and squeeze your glutes to stand tall.',
    ],
    scienceTip:
      'Teaches the hip hinge with almost no lower-back load, and the cable keeps tension on the glutes all the way to lockout.',
  },
  'walking-lunge': {
    id: 'walking-lunge',
    name: 'Dumbbell Walking Lunge',
    muscles: ['Glutes', 'Quads', 'Adductors'],
    equipment: 'dumbbell',
    perSide: true,
    formCues: [
      'Take long strides and lower your back knee toward the floor.',
      'Lean your torso slightly forward to bias the glutes.',
      'Push through the front heel into the next step.',
    ],
    scienceTip:
      'Long strides put the glutes under a deep stretch. Lunges were shown to grow the glutes comparably to squats while needing much lighter weights.',
  },
  'hack-squat': {
    id: 'hack-squat',
    name: 'Hack Squat',
    muscles: ['Quads', 'Glutes'],
    equipment: 'machine',
    formCues: [
      'Back flat on the pad, feet shoulder-width in the middle of the platform.',
      'Lower until your thighs pass parallel, knees tracking over toes.',
      'Drive up through your whole foot without locking out hard.',
    ],
    scienceTip:
      'The machine supports your back so you can push your legs close to failure safely. Deep knee bends train the quads at long lengths, which drives growth.',
  },
  'pallof-press': {
    id: 'pallof-press',
    name: 'Pallof Press',
    muscles: ['Obliques', 'Deep core'],
    equipment: 'cable',
    perSide: true,
    formCues: [
      'Stand side-on to a cable or band at chest height.',
      'Press the handle straight out and resist being twisted.',
      'Hold for 2 seconds, then bring it back to your chest.',
    ],
    scienceTip:
      'An anti-rotation drill: the core\u2019s main job in lifting is to resist twisting, which protects the spine and builds a strong, tight waist.',
  },
};

export const WORKOUT_PLAN: WorkoutDay[] = [
  {
    id: 'upper-a',
    name: 'Upper Body A',
    shortName: 'Upper A',
    focus: 'Back, chest & shoulders',
    description: 'Vertical pull and incline press, with shoulder and posture work.',
    estimatedMinutes: 55,
    suggestedWeekday: 'Mon',
    slots: [
      { id: 'ua-1', primaryId: 'lat-pulldown', alternativeId: 'band-pulldown', warmupSets: 2, workingSets: 3, repRange: [8, 12], restSeconds: 120, rir: '1–2' },
      { id: 'ua-2', primaryId: 'incline-db-press', alternativeId: 'decline-pushup', warmupSets: 1, workingSets: 3, repRange: [8, 12], restSeconds: 120, rir: '1–2' },
      { id: 'ua-3', primaryId: 'cable-row', alternativeId: 'db-row', warmupSets: 0, workingSets: 3, repRange: [10, 12], restSeconds: 90, rir: '1–2' },
      { id: 'ua-4', primaryId: 'cable-lateral-raise', alternativeId: 'db-lateral-raise', warmupSets: 0, workingSets: 3, repRange: [12, 15], restSeconds: 60, rir: '0–1' },
      { id: 'ua-5', primaryId: 'rope-pushdown', alternativeId: 'overhead-db-extension', warmupSets: 0, workingSets: 2, repRange: [10, 15], restSeconds: 60, rir: '0–1' },
      { id: 'ua-6', primaryId: 'face-pull', alternativeId: 'band-pull-apart', warmupSets: 0, workingSets: 2, repRange: [12, 20], restSeconds: 60, rir: '1–2' },
    ],
  },
  {
    id: 'lower-a',
    name: 'Lower Body A',
    shortName: 'Lower A',
    focus: 'Glutes & hamstrings',
    description: 'Glute-focused day built around the hip thrust and Romanian deadlift.',
    estimatedMinutes: 60,
    suggestedWeekday: 'Tue',
    slots: [
      { id: 'la-1', primaryId: 'hip-thrust', alternativeId: 'db-hip-thrust', warmupSets: 2, workingSets: 3, repRange: [8, 12], restSeconds: 150, rir: '1–2' },
      { id: 'la-2', primaryId: 'rdl', alternativeId: 'db-rdl', warmupSets: 1, workingSets: 3, repRange: [8, 10], restSeconds: 150, rir: '2' },
      { id: 'la-3', primaryId: 'bulgarian-split-squat', alternativeId: 'db-step-up', warmupSets: 0, workingSets: 3, repRange: [8, 12], restSeconds: 90, rir: '1–2', perSide: true },
      { id: 'la-4', primaryId: 'lying-leg-curl', alternativeId: 'sliding-leg-curl', warmupSets: 0, workingSets: 3, repRange: [10, 12], restSeconds: 90, rir: '1' },
      { id: 'la-5', primaryId: 'hip-abduction', alternativeId: 'band-abduction', warmupSets: 0, workingSets: 3, repRange: [15, 20], restSeconds: 60, rir: '0–1' },
      { id: 'la-6', primaryId: 'cable-kickback', alternativeId: 'band-kickback', warmupSets: 0, workingSets: 2, repRange: [12, 15], restSeconds: 60, rir: '0–1', perSide: true },
    ],
  },
  {
    id: 'upper-b',
    name: 'Upper Body B',
    shortName: 'Upper B',
    focus: 'Shoulders, back & arms',
    description: 'Overhead press and pull-ups, plus arms and rear delts.',
    estimatedMinutes: 55,
    suggestedWeekday: 'Thu',
    slots: [
      { id: 'ub-1', primaryId: 'machine-shoulder-press', alternativeId: 'db-shoulder-press', warmupSets: 2, workingSets: 3, repRange: [8, 12], restSeconds: 120, rir: '1–2' },
      { id: 'ub-2', primaryId: 'assisted-pullup', alternativeId: 'db-pullover', warmupSets: 1, workingSets: 3, repRange: [6, 10], restSeconds: 120, rir: '1–2' },
      { id: 'ub-3', primaryId: 'flat-db-press', alternativeId: 'pushup', warmupSets: 1, workingSets: 3, repRange: [8, 12], restSeconds: 120, rir: '1–2' },
      { id: 'ub-4', primaryId: 'chest-supported-row', alternativeId: 'bent-over-db-row', warmupSets: 0, workingSets: 3, repRange: [10, 12], restSeconds: 90, rir: '1–2' },
      { id: 'ub-5', primaryId: 'cable-curl', alternativeId: 'db-curl', warmupSets: 0, workingSets: 2, repRange: [10, 15], restSeconds: 60, rir: '0–1' },
      { id: 'ub-6', primaryId: 'reverse-pec-deck', alternativeId: 'db-reverse-fly', warmupSets: 0, workingSets: 3, repRange: [12, 15], restSeconds: 60, rir: '0–1' },
    ],
  },
  {
    id: 'lower-b',
    name: 'Lower Body B',
    shortName: 'Lower B',
    focus: 'Quads, glutes & core',
    description: 'Squat-focused day with posterior-chain accessories and core.',
    estimatedMinutes: 60,
    suggestedWeekday: 'Fri',
    slots: [
      { id: 'lb-1', primaryId: 'back-squat', alternativeId: 'goblet-squat', warmupSets: 2, workingSets: 3, repRange: [6, 10], restSeconds: 180, rir: '2' },
      { id: 'lb-2', primaryId: 'leg-press', alternativeId: 'db-reverse-lunge', warmupSets: 1, workingSets: 3, repRange: [10, 12], restSeconds: 120, rir: '1–2' },
      { id: 'lb-3', primaryId: 'back-extension', alternativeId: 'single-leg-rdl', warmupSets: 0, workingSets: 3, repRange: [12, 15], restSeconds: 90, rir: '1–2' },
      { id: 'lb-4', primaryId: 'leg-extension', alternativeId: 'sissy-squat', warmupSets: 0, workingSets: 2, repRange: [12, 15], restSeconds: 60, rir: '0–1' },
      { id: 'lb-5', primaryId: 'seated-leg-curl', alternativeId: 'sliding-leg-curl', warmupSets: 0, workingSets: 3, repRange: [10, 12], restSeconds: 90, rir: '1' },
      { id: 'lb-6', primaryId: 'calf-raise', alternativeId: 'single-leg-calf-raise', warmupSets: 0, workingSets: 3, repRange: [10, 15], restSeconds: 60, rir: '1' },
      { id: 'lb-7', primaryId: 'knee-raise', alternativeId: 'dead-bug', warmupSets: 0, workingSets: 2, repRange: [10, 15], restSeconds: 60, rir: '1–2' },
    ],
  },
];

export const TRAINING_PRINCIPLES = [
  {
    title: 'Double progression',
    body: 'Work within the rep range. Once you hit the top of the range on every working set, add the smallest weight jump (1–2.5 kg) next session and build the reps back up.',
  },
  {
    title: 'Reps in reserve (RIR)',
    body: 'RIR 1–2 means stopping when you could do 1–2 more good reps. Training this close to failure stimulates growth while keeping form crisp and recovery manageable.',
  },
  {
    title: 'Warm-up sets',
    body: 'Before your first heavy lift, do ~50% of your working weight for 8–10 reps, then ~75% for 3–5 reps. Warm-ups prime the movement without causing fatigue.',
  },
  {
    title: 'Rest properly',
    body: 'Longer rests (2–3 min) on big compound lifts let you lift more total volume, which research links to more muscle growth than short rests.',
  },
];

export const FULL_BODY_PLAN: WorkoutDay[] = [
  {
    id: 'full-a',
    name: 'Full Body A',
    shortName: 'Full A',
    focus: 'Glutes, back & chest',
    description: 'Hip thrust and pulldown lead the way, with a press, a hinge and side delts.',
    estimatedMinutes: 55,
    suggestedWeekday: 'Mon',
    slots: [
      { id: 'fa-1', primaryId: 'hip-thrust', alternativeId: 'db-hip-thrust', warmupSets: 2, workingSets: 3, repRange: [8, 12], restSeconds: 150, rir: '1–2' },
      { id: 'fa-2', primaryId: 'lat-pulldown', alternativeId: 'band-pulldown', warmupSets: 1, workingSets: 3, repRange: [8, 12], restSeconds: 120, rir: '1–2' },
      { id: 'fa-3', primaryId: 'hack-squat', alternativeId: 'goblet-squat', warmupSets: 1, workingSets: 3, repRange: [10, 12], restSeconds: 120, rir: '1–2' },
      { id: 'fa-4', primaryId: 'incline-db-press', alternativeId: 'decline-pushup', warmupSets: 0, workingSets: 3, repRange: [8, 12], restSeconds: 90, rir: '1–2' },
      { id: 'fa-5', primaryId: 'cable-lateral-raise', alternativeId: 'db-lateral-raise', warmupSets: 0, workingSets: 2, repRange: [12, 15], restSeconds: 60, rir: '0–1' },
    ],
  },
  {
    id: 'full-b',
    name: 'Full Body B',
    shortName: 'Full B',
    focus: 'Hamstrings, shoulders & rows',
    description: 'RDLs and split squats for the lower body, overhead press and rows up top.',
    estimatedMinutes: 55,
    suggestedWeekday: 'Wed',
    slots: [
      { id: 'fb-1', primaryId: 'rdl', alternativeId: 'db-rdl', warmupSets: 2, workingSets: 3, repRange: [8, 10], restSeconds: 150, rir: '2' },
      { id: 'fb-2', primaryId: 'machine-shoulder-press', alternativeId: 'db-shoulder-press', warmupSets: 1, workingSets: 3, repRange: [8, 12], restSeconds: 120, rir: '1–2' },
      { id: 'fb-3', primaryId: 'bulgarian-split-squat', alternativeId: 'db-step-up', warmupSets: 0, workingSets: 3, repRange: [8, 12], restSeconds: 90, rir: '1–2', perSide: true },
      { id: 'fb-4', primaryId: 'cable-row', alternativeId: 'db-row', warmupSets: 0, workingSets: 3, repRange: [10, 12], restSeconds: 90, rir: '1–2' },
      { id: 'fb-5', primaryId: 'hip-abduction', alternativeId: 'band-abduction', warmupSets: 0, workingSets: 2, repRange: [15, 20], restSeconds: 60, rir: '0–1' },
    ],
  },
  {
    id: 'full-c',
    name: 'Full Body C',
    shortName: 'Full C',
    focus: 'Quads, glutes, arms & core',
    description: 'Leg press and lunges, pull-ups, then arms and an anti-rotation core finisher.',
    estimatedMinutes: 55,
    suggestedWeekday: 'Fri',
    slots: [
      { id: 'fc-1', primaryId: 'leg-press', alternativeId: 'walking-lunge', warmupSets: 2, workingSets: 3, repRange: [10, 12], restSeconds: 120, rir: '1–2' },
      { id: 'fc-2', primaryId: 'assisted-pullup', alternativeId: 'db-pullover', warmupSets: 1, workingSets: 3, repRange: [6, 10], restSeconds: 120, rir: '1–2' },
      { id: 'fc-3', primaryId: 'cable-pull-through', alternativeId: 'glute-bridge', warmupSets: 0, workingSets: 3, repRange: [12, 15], restSeconds: 90, rir: '1–2' },
      { id: 'fc-4', primaryId: 'rope-pushdown', alternativeId: 'overhead-db-extension', warmupSets: 0, workingSets: 2, repRange: [10, 15], restSeconds: 60, rir: '0–1' },
      { id: 'fc-5', primaryId: 'cable-curl', alternativeId: 'db-curl', warmupSets: 0, workingSets: 2, repRange: [10, 15], restSeconds: 60, rir: '0–1' },
      { id: 'fc-6', primaryId: 'pallof-press', alternativeId: 'dead-bug', warmupSets: 0, workingSets: 2, repRange: [10, 12], restSeconds: 60, rir: '1–2', perSide: true },
    ],
  },
];

export type ProgramId = 'upper_lower_4' | 'full_body_3';

export interface Program {
  id: ProgramId;
  name: string;
  daysPerWeek: number;
  description: string;
  days: WorkoutDay[];
}

export const PROGRAMS: Record<ProgramId, Program> = {
  upper_lower_4: {
    id: 'upper_lower_4',
    name: 'Upper / Lower',
    daysPerWeek: 4,
    description: '4 days a week. Each muscle is trained twice weekly with glute-focused lower days.',
    days: WORKOUT_PLAN,
  },
  full_body_3: {
    id: 'full_body_3',
    name: 'Full Body',
    daysPerWeek: 3,
    description: '3 days a week for busy schedules. Still hits every muscle about twice a week.',
    days: FULL_BODY_PLAN,
  },
};

export function resolvePlan(programId: ProgramId, customPlan: WorkoutDay[] | null): WorkoutDay[] {
  return customPlan ?? PROGRAMS[programId]?.days ?? WORKOUT_PLAN;
}

export function getExercise(id: string): Exercise {
  const exercise = EXERCISES[id];
  if (!exercise) throw new Error(`Unknown exercise: ${id}`);
  return exercise;
}

export function getWorkoutDay(id: string, plan: WorkoutDay[] = WORKOUT_PLAN): WorkoutDay | undefined {
  return plan.find((d) => d.id === id);
}

/** Looks a day up in the active plan first, then in every preset (for old history entries). */
export function findWorkoutDay(id: string, plan: WorkoutDay[]): WorkoutDay | undefined {
  return (
    getWorkoutDay(id, plan) ??
    Object.values(PROGRAMS)
      .flatMap((p) => p.days)
      .find((d) => d.id === id)
  );
}

export function getSlot(slotId: string, plan: WorkoutDay[] = WORKOUT_PLAN): ExerciseSlot | undefined {
  for (const day of plan) {
    const slot = day.slots.find((s) => s.id === slotId);
    if (slot) return slot;
  }
  return undefined;
}
