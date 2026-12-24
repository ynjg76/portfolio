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
    title: "Monte Carlo Localization",
    subtitle: "Probabilistic positioning on the VEX V5 Robot Brain",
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
        "The illustrated model assumes a known heading and ranges to two walls. Each particle predicts those ranges from its own position. The difference between the predicted and observed ranges is the residual. A Gaussian measurement model gives a larger weight to smaller residuals.",
        "When the uncertainty σ is small, even a modest mismatch sharply reduces a weight. If the sensor is noisier than the model assumes, useful hypotheses can disappear in one update.",
      ],
      [
        "Resampling",
        "Normalize the weights so that they sum to one. Walk along their cumulative sum with evenly spaced samples and a random starting offset. A particle with twice the weight occupies twice the interval and receives twice as many copies on average. The next motion update separates those copies.",
      ],
      [
        "When certainty is misleading",
        "A tight cluster measures agreement among the surviving particles. It can be completely wrong. If someone picks up the robot and sets it down elsewhere, the old estimate can persist even as the readings change. The illustrated model injects a few fresh guesses to allow recovery. In a symmetrical field, two locations can produce similar measurements for much longer.",
      ],
      [
        "Fitting a control loop",
        "For a fixed sensor set, twice as many particles means roughly twice as many measurement predictions. On embedded hardware I care about the age of the estimate when the drive controller reads it. A sensible test compares position error and update time across particle counts on the same route. The animation is a separate teaching implementation.",
      ],
    ],
  },
  {
    slug: "collision-prediction",
    area: "research",
    short: "Intersection Collision Prediction",
    title: "Intersection Collision Prediction",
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
    title: "Assistive Robotics",
    subtitle: "Interpreting unfamiliar instructions using visual context",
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
];
export const route = (p: Project) => "/" + p.area + "/" + p.slug;
