export type Section = [string, ...string[]];
export type Project = {
  slug: string;
  area: "engineering" | "research";
  title: string;
  short: string;
  subtitle: string;
  status: string;
  fields: string[];
  summary: string;
  sections: Section[];
  year?: number;
  image?: string;
  glb?: string;
  video?: string;
  gallery?: [string, string][];
  comparison?: [string, string];
  code?: string;
  resources?: [string, string][];
  publication?: { text: string; citation?: string };
};
export const projects: Project[] = [
  {
    slug: "orbit",
    area: "research",
    short: "ORBIT",
    title: "ORBIT",
    subtitle:
      "Real-Time Intelligent Signal Control for Single-Lane Roundabouts",
    status: "Manuscript submitted",
    fields: [
      "Computer vision",
      "Intelligent transportation systems",
      "Machine learning",
      "Traffic engineering",
      "Simulation",
    ],
    summary:
      "Can a short pause on a busy approach give another queue a chance to move? ORBIT uses computer vision to predict where vehicles will leave a roundabout and control entry signals.",
    sections: [
      [
        "The gap that never comes",
        "A single-lane roundabout relies on gaps. When most of the traffic arrives from one direction, a driver at the next entrance can spend a long time waiting for one. ORBIT looks at approaching and circulating vehicles together to decide when to interrupt that stream.",
        "An important distinction is where a car is going. A vehicle headed for the exit just before a waiting driver creates a very different situation from one continuing past that entrance. From a single frame, those cars can look almost identical.",
      ],
      [
        "From tires to trajectories",
        "Cameras near the splitter islands observe traffic close to the entrances and exits. A custom YOLO-based detector and tire tracking provide points close to the road surface. The NVIDIA Jetson AGX Orin processes the camera view. Linking observations across frames turns a series of detections into a vehicle trajectory.",
        "Why track a tire? The middle of a bounding box can shift as a vehicle turns and exposes more of its side. The tire offers a reference closer to the plane where the movement actually happens. Occlusion still matters. A missing observation leaves a gap in the track.",
      ],
      [
        "Comparing paths",
        "Even on the same route, a slow car contributes more video frames than a fast one. The Ramer–Douglas–Peucker algorithm simplifies the geometry. Connect the endpoints of a track, find the point farthest from that segment, and split there if the deviation exceeds a tolerance. Repeat on the two shorter sections.",
        "Resampling along the simplified line gives a more consistent spacing between points. These paths can be used to generate reference routes. Comparing an unfinished trajectory against reference paths helps predict the exit while there is still time to act. Paths that share a long initial arc are especially difficult to distinguish early.",
      ],
      [
        "One controller, several approaches",
        "A centralized controller uses the predicted movements to inform signal decisions across entrances. Holding an approach has a cost for the people waiting there. The question for evaluation is whether the gaps created downstream justify that cost across the roundabout.",
      ],
      [
        "A matched-pair experiment",
        "Four traffic scenarios were tested in microsimulation. Each signalized run was paired with an unsignalized run using the same seeded demand. That gives both controllers the same sequence of arrivals to contend with. A new random rush hour for each run would make the effect of the controller harder to isolate.",
      ],
      [
        "What changed with latency",
        "The reported improvement in traffic flow reached up to 42% under the tested conditions. That figure is the largest reported improvement across those conditions. It should not be read as an average or a forecast for a particular road.",
        "Introducing approximately 0.3 seconds of simulated camera-processing delay eliminated much of the advantage. A prediction can describe the scene accurately at capture time and still be stale when the signal changes.",
      ],
      [
        "What I took away",
        "Replaying demand let me ask a narrower question about timing. What happens if the traffic stays the same and only the age of the observation changes? That constraint made latency part of the traffic problem.",
        "A field test would also have to contend with camera placement, weather, occlusion and how drivers respond to an unfamiliar signal. Reproducibility made the simulation useful, but it cannot establish what drivers will do on a real road.",
      ],
    ],
    publication: {
      text: "With mentorship from Dr. Wang at the University of Mississippi, I co-authored a related manuscript submitted to the 2026 International Conference on Computational Science and Computational Intelligence.",
    },
  },
  {
    slug: "monte-carlo-localization",
    area: "engineering",
    short: "Monte Carlo Localization",
    title: "Where Does My Robot Think It Is?",
    subtitle: "Monte Carlo Localization on the VEX V5 Robot Brain",
    status: "Competition robotics",
    fields: ["Algorithms", "Robotics", "Embedded Systems"],
    summary:
      "A robot can measure how far its wheels turn and still lose track of its position. A particle filter keeps hundreds of possible answers in play.",
    sections: [
      [
        "Start with many guesses",
        "Each particle represents one possible robot position. With no starting information, spread the particles across the field. On the VEX V5 Robot Brain, keeping and updating those hypotheses competes with the time needed for driving, sensing and control.",
      ],
      [
        "What the wheels tell us",
        "Odometry turns wheel motion into an estimate of displacement. A motion model moves each guess by that displacement with a little variation. A slipping wheel can introduce a persistent bias. The longer the drive, the farther that bias can carry the estimate from the robot.",
      ],
      [
        "What the walls tell us",
        "The browser model assumes a known heading and ranges to two walls. Each particle predicts those ranges from its own position. The difference between the predicted and observed ranges is the residual. A Gaussian measurement model gives a larger weight to smaller residuals.",
        "When the uncertainty σ is small, even a modest mismatch sharply reduces a weight. If the sensor is noisier than the model assumes, useful hypotheses can disappear in one update.",
      ],
      [
        "Resampling",
        "Normalize the weights so that they sum to one. Walk along their cumulative sum with evenly spaced samples and a random starting offset. A particle with twice the weight occupies twice the interval and receives twice as many copies on average. The next motion update separates those copies.",
      ],
      [
        "When certainty is misleading",
        "A tight cluster measures agreement among the surviving particles. It can be completely wrong. If someone picks up the robot and sets it down elsewhere, the old estimate can persist even as the readings change. The browser model injects a few fresh guesses to allow recovery. In a symmetrical field, two locations can produce similar measurements for much longer.",
      ],
      [
        "Fitting a control loop",
        "For a fixed sensor set, twice as many particles means roughly twice as many measurement predictions. On embedded hardware I care about the age of the estimate when the drive controller reads it. A sensible test compares position error and update time across particle counts on the same route. The browser example is a separate teaching implementation.",
      ],
    ],
  },
  {
    slug: "collision-prediction",
    area: "research",
    short: "Intersection Collision Prediction",
    title: "Predicting Vehicle–Pedestrian Conflicts at Intersections",
    subtitle: "Right turns on red and the timing of a crossing",
    status: "Field research",
    fields: ["Computer vision", "Tracking", "Embedded systems"],
    summary:
      "A turning car and a pedestrian can cross the same point several seconds apart. Predicting a conflict means estimating when each will get there.",
    sections: [
      [
        "Looking across the crosswalk",
        "A driver turning right on red may be looking left for an opening while a pedestrian approaches from the right. My earlier research explored whether a camera could identify a potential conflict as those two paths developed.",
      ],
      [
        "Collecting tracks in the field",
        "The useful unit in intersection footage is a sequence of observations of the same road user. YOLOv11 detects pedestrians and vehicles. Tracking links detections between frames. A vehicle that briefly hides a pedestrian can interrupt the very track needed for prediction.",
      ],
      [
        "Distance and time",
        "Nearest-distance calculations describe the current separation. Changes in position across frames give motion vectors. Projecting both positions forward and comparing them at matching times gives a way to estimate collision likelihood. A path intersection alone leaves out the timing.",
      ],
      [
        "At the edge",
        "Deployment on the NVIDIA Jetson Orin Nano puts inference, tracking and prediction on a limited computing budget. Every frame spent processing an observation shortens the remaining prediction horizon.",
      ],
      [
        "Limits of a camera view",
        "Field research made the difference between image distance and physical distance hard to ignore. Perspective changes the meaning of a pixel across the frame. Calibration, missed detections, a driver braking or a pedestrian changing direction can all change the estimate. This work does not establish a safe threshold for an intervention.",
      ],
    ],
  },
  {
    slug: "embodied-ai",
    area: "research",
    short: "Assistive Robotics",
    title: "Making Robots Understand Unfamiliar Instructions",
    subtitle: "Improving generalization in language-conditioned robots",
    status: "Proposed research",
    fields: ["Embodied AI", "Robotics", "Machine learning"],
    summary:
      "Could a robot use what it sees to translate an unfamiliar request into a sequence of instructions it already understands?",
    sections: [
      [
        "A request with several parts",
        "Consider “bring me the two cups beside the book.” A policy trained to pick up one cup might recognize every object and still miss the quantity or choose the wrong pair. For someone with limited mobility, correcting that mistake could be harder than making the request.",
      ],
      [
        "A proposed intermediate step",
        "I want to test a vision-language system that reads the instruction alongside a camera observation and reconstructs a command in terms the trained policy can execute. After each action, a new view would let the system check what changed before continuing.",
      ],
      [
        "Separating the questions",
        "I would vary one feature at a time. Hold the objects fixed and ask for an unseen quantity. Then keep the quantity and swap “left of” for “behind.” Finally combine familiar actions in a new order to test compositional generalization.",
      ],
      [
        "When to ask for help",
        "If two books are visible, the instruction may be ambiguous. A useful comparison would include asking for clarification, attempting the task directly and reconstructing the instruction. A moved cup or a failed grasp could test error recovery. These are proposed experiments.",
      ],
    ],
  },
  {
    slug: "odometry-wheel",
    area: "engineering",
    short: "Odometry Omniwheel",
    title: "Custom Odometry Omniwheel",
    subtitle: "Seven rollers in a compact tracking wheel",
    status: "Design concept",
    fields: ["Mechanical Design", "Computer-Aided Design", "Robotics"],
    summary:
      "A compact 3D-printed tracking wheel designed to roll forward and slip sideways without dragging the drivetrain.",
    sections: [
      [
        "A wheel with two jobs",
        "The main wheel turns a shaft connected to a rotation sensor. When the robot moves sideways, the small rollers around the rim should turn freely so that lateral motion contributes as little drag as possible.",
      ],
      [
        "Packaging the hub",
        "The target diameter is approximately 2–2.25 inches. Seven roller axles, a shaft interface and a three-screw assembly concept have to share that space. Moving a screw toward the rim makes it easier to reach but takes space from the roller supports.",
      ],
      [
        "Checking clearance",
        "A useful first check is to spin each roller through a complete turn after tightening the hub. Then roll the assembly along a straight edge and watch the handoff from one roller to the next. Uneven contact can appear as periodic variation in the sensor reading. The illustration above has no dimensional scale.",
      ],
    ],
  },
  {
    slug: "pneumatic-claw",
    area: "engineering",
    short: "Pneumatic Claw",
    title: "Pneumatic Claw",
    subtitle: "Fitting a curved grip around a game object",
    status: "Iterative design",
    fields: ["Mechanical Design", "Computer-Aided Design", "Robotics"],
    summary:
      "How curved jaws, compliant TPU surfaces and mechanical stops share the small space at the end of a robot arm.",
    sections: [
      [
        "Where contact begins",
        "A curved jaw can guide an off-center object toward the middle as the mechanism closes. The geometry has to leave enough room for the object to enter before the first contact. TPU surfaces add compliance where the two parts meet.",
      ],
      [
        "From stroke to rotation",
        "The cylinder moves in a straight line while the jaw rotates. In CAD, sweeping the linkage through the stroke exposes positions where a short lever arm reduces the available gripping torque or a fitting collides with the frame.",
      ],
      [
        "What to compare between revisions",
        "Mechanical hard stops define the travel limits. I would compare open clearance, the closed gap with the TPU installed, and access to the air lines at both stops. A physical check should include approaching the object at an angle.",
      ],
    ],
  },
  {
    slug: "vex-robot",
    area: "engineering",
    short: "Competition Robot",
    title: "Competition Robotics",
    subtitle: "Mechanical design and autonomous programming in VEX Robotics",
    status: "VEX Robotics",
    fields: ["Robotics", "Embedded Systems", "Mechanical Design"],
    summary:
      "A look at the decisions that connect a drivetrain, a lifting mechanism and an autonomous routine on the competition field.",
    sections: [
      [
        "Drivetrain and transmission",
        "Over three years of VEX Robotics I’ve worked on mechanical design and autonomous programming. A useful starting point for a drivetrain is the load it needs to move. The transmission trades wheel speed against torque, and backlash can show up when a controller reverses direction.",
      ],
      [
        "Comparing lifts",
        "A double reverse four-bar pairs two linkages so their horizontal motions can largely cancel. A cascade lift extends nested stages. Comparing them means considering the space needed while folded, stiffness at full extension and how the load shifts over the wheels. These are design options, not a build record for a particular season.",
      ],
      [
        "Pneumatics",
        "A pneumatic mechanism can switch quickly between two positions. Its packaging includes the cylinder, valve, tubing and room for the linkage to move. A hard stop gives the mechanism a repeatable endpoint.",
      ],
      [
        "Autonomous control",
        "Odometry supplies a running estimate of pose. PID control turns the error between that estimate and a target into a command. Proportional response corrects the present error, integral action accumulates a persistent offset and derivative action responds to how quickly the error changes.",
      ],
      [
        "Competition testing",
        "A repeatable route can still end in the wrong place. Comparing the measured endpoint with the estimated endpoint separates localization error from a failure to reach the commanded pose. Testing from slightly different start positions also reveals how much a routine relies on perfect placement.",
      ],
    ],
  },
];
export const route = (p: Project) => "/" + p.area + "/" + p.slug;
