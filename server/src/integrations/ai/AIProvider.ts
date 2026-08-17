export interface AIAnalysisOutput {
  language: string;
  category: string;
  subcategory: string;
  priority: string;
  sentiment: string;
  urgency: number;
  emergency: boolean;
  emergencyType?: string;
  location: string;
  zone: string;
  summary: string;
  department: string;
  recommendedTeam: string;
  recommendedAction: string;
  confidence: {
    classification: number;
    department: number;
    location: number;
  };
  entities: string[];
}

export interface IAIProvider {
  analyzeComplaint(transcript: string, rawInput?: string): Promise<AIAnalysisOutput>;
  detectDuplicates(category: string, location: string, description: string): Promise<Array<{ id: string; score: number; reason: string }>>;
  generateInsights(): Promise<any[]>;
}

export class MockAIProvider implements IAIProvider {
  async analyzeComplaint(transcript: string, rawInput?: string): Promise<AIAnalysisOutput> {
    const text = (transcript + ' ' + (rawInput || '')).toLowerCase();

    const isFire = text.includes('fire') || text.includes('புகை') || text.includes('smoke') || text.includes('தீப்பற்றி') || text.includes('disaster');
    const isElec = text.includes('elec') || text.includes('power') || text.includes('spark') || text.includes('light') || text.includes('transformer') || text.includes('மின்சாரம்');
    const isSan = text.includes('sanitat') || text.includes('garbage') || text.includes('waste') || text.includes('drain') || text.includes('sewage') || text.includes('சாக்கடை');
    const isPolice = text.includes('police') || text.includes('traffic') || text.includes('crime') || text.includes('theft') || text.includes('law');
    const isHealth = text.includes('health') || text.includes('hospital') || text.includes('doctor') || text.includes('ambulance') || text.includes('108');
    const isTrans = text.includes('trans') || text.includes('bus') || text.includes('mtc') || text.includes('vehicle');
    const isPwd = text.includes('public works') || text.includes('road') || text.includes('bridge') || text.includes('pothole') || text.includes('pwd');
    const isCorp = text.includes('municipal') || text.includes('gcc') || text.includes('tax') || text.includes('corporation');

    let category = "Water Supply";
    let subcategory = "Pipeline Breakdown";
    let department = "Water Board";
    let team = "Zone 4 Maintenance Squad";
    let action = "Inspect trunk pipeline grid near site";
    let priority = "HIGH";
    let emergency = false;
    let emergencyType: string | undefined = undefined;
    let summary = "Water supply disruption or pipeline issue reported by citizen.";

    if (isFire) {
      category = "Fire Emergency";
      subcategory = "Structural Fire & Smoke";
      department = "Fire & Rescue";
      team = "Ambattur Fire Tender 1";
      action = "Immediate dispatch of fire tender squad";
      priority = "CRITICAL";
      emergency = true;
      emergencyType = "Structural Fire";
      summary = "Active fire emergency or smoke report near commercial facility.";
    } else if (isElec) {
      category = "Electricity Boards";
      subcategory = "Power Line Breakdown & Transformer";
      department = "Electricity Board";
      team = "Zone 2 Electrical Squad";
      action = "Isolate feeder line and inspect local transformer";
      priority = "HIGH";
      summary = "Power failure or electrical spark issue reported by citizen.";
    } else if (isSan) {
      category = "Sanitation";
      subcategory = "Solid Waste & Sewage Overflow";
      department = "Sanitation";
      team = "Sanitation De-silting Squad 5";
      action = "Deploy vacuum waste clearance vehicle";
      priority = "MEDIUM";
      summary = "Garbage accumulation or drainage overflow reported by citizen.";
    } else if (isPolice) {
      category = "Police";
      subcategory = "Traffic Control & Security";
      department = "Police";
      team = "Division Patrol Unit 3";
      action = "Deploy patrol vehicle to inspect location";
      priority = "HIGH";
      summary = "Traffic disruption or police helpline query reported by citizen.";
    } else if (isHealth) {
      category = "Healthcare";
      subcategory = "Public Health & Sanitation Hygiene";
      department = "Healthcare";
      team = "Medical Inspection Team 2";
      action = "Dispatch public health officer to location";
      priority = "HIGH";
      summary = "Public healthcare or medical assistance request reported by citizen.";
    } else if (isTrans) {
      category = "Transport";
      subcategory = "Bus Transit & Depot Facilities";
      department = "Transport";
      team = "MTC Transit Inspection Squad";
      action = "Inspect bus route and transit schedule";
      priority = "MEDIUM";
      summary = "Public bus transport service issue reported by citizen.";
    } else if (isPwd) {
      category = "Public Works";
      subcategory = "Road Repair & Bridge Infrastructure";
      department = "Public Works";
      team = "PWD Road Works Crew 4";
      action = "Patch pothole damage and inspect road grid";
      priority = "MEDIUM";
      summary = "Damaged road or public infrastructure defect reported by citizen.";
    } else if (isCorp) {
      category = "Municipal Corporation";
      subcategory = "Grievance Cell & Civic Amenities";
      department = "Municipal Corporation";
      team = "GCC Civic Response Squad";
      action = "Inspect civic amenity and verify grievance";
      priority = "MEDIUM";
      summary = "Municipal civic grievance reported by citizen.";
    }

    return {
      language: text.includes('எங்கள்') || text.includes('புகை') ? "Tamil" : "English",
      category,
      subcategory,
      priority,
      sentiment: emergency ? "Panicked" : "Frustrated",
      urgency: emergency ? 99 : 82,
      emergency,
      emergencyType,
      location: text.includes('t nagar') ? "T Nagar" : text.includes('ambattur') ? "Ambattur" : text.includes('adyar') ? "Adyar" : "Anna Nagar",
      zone: text.includes('t nagar') ? "Zone 2" : text.includes('ambattur') ? "Zone 5" : text.includes('adyar') ? "Zone 3" : "Zone 4",
      summary,
      department,
      recommendedTeam: team,
      recommendedAction: action,
      confidence: {
        classification: 0.96,
        department: 0.94,
        location: 0.90
      },
      entities: [
        "LOC: Chennai City Grid",
        "STATUS: Active Intake"
      ]
    };
  }

  async detectDuplicates(category: string, location: string, description: string): Promise<Array<{ id: string; score: number; reason: string }>> {
    return [
      { id: "CMP-10452", score: 0.94, reason: "Same category, location grid, and onset timestamp." },
      { id: "CMP-10468", score: 0.91, reason: "Identical issue description in Anna Nagar." }
    ];
  }

  async generateInsights(): Promise<any[]> {
    return [
      {
        type: "PREDICTED_HOTSPOT",
        title: "Post-Rainfall Drainage Outbreak Risk",
        risk: "HIGH",
        zone: "Zone 7",
        predictedIncrease: 42,
        reason: "Historical rainfall data correlated with recent 48-hour drainage complaint pattern.",
        recommendation: "Deploy heavy desilting inspection pumps to Zone 7 before citizen complaints surge further."
      }
    ];
  }
}

export class AIFactory {
  static getProvider(): IAIProvider {
    return new MockAIProvider();
  }
}
