import os
import random
import pandas as pd
from dotenv import load_dotenv

load_dotenv()

# Define categories, urgencies, and sentiments
CATEGORIES = ["Water", "Electricity", "Transport", "Police", "Health", "Municipal", "Other"]
URGENCIES = ["Low", "Medium", "High", "Emergency"]
SENTIMENTS = ["Positive", "Neutral", "Negative", "Frustrated"]

# Rich seed templates with category AND problemType
WATER_COMPLAINTS = [
    ("There is no water supply in our colony since yesterday morning. Pipeline issue.", "Water", "No Supply", "High", "Frustrated"),
    ("Low water pressure in Sector 4 Ward 12. Kindly inspect the pump house.", "Water", "No Supply", "Medium", "Neutral"),
    ("Main water pipe burst near Green Park metro station. Water flooding the road!", "Water", "Pipe Damage", "Emergency", "Frustrated"),
    ("Contaminated yellow muddy water coming out of taps in Shastri Nagar.", "Water", "Water Quality", "High", "Negative"),
    ("Water tank billing issue, I was overcharged for this month.", "Water", "Billing Issue", "Low", "Negative"),
    ("Thank you water department for repairing the broken pipe quickly today.", "Water", "Pipe Damage", "Low", "Positive"),
    ("Pani nahi aa raha 2 din se, please jaldi saaf pani ki supply shuru karein.", "Water", "No Supply", "High", "Frustrated"),
    ("Paani ki pipe leak ho rahi hai main road par, bahut paani waste ho raha hai.", "Water", "Pipe Damage", "Medium", "Negative"),
    ("Water tanker driver is asking for extra money illegally in Ward 5.", "Water", "Billing Issue", "High", "Frustrated"),
    ("Sewage water mixing with drinking water line in Block C. Health hazard!", "Water", "Water Quality", "Emergency", "Frustrated")
]

ELECTRICITY_COMPLAINTS = [
    ("Power outage in Phase 2 for past 6 hours. Transformer sparked and caught fire!", "Electricity", "Transformer Fire", "Emergency", "Frustrated"),
    ("Frequent voltage fluctuations damaging home electronics in Ward 9.", "Electricity", "Voltage Fluctuation", "High", "Negative"),
    ("Incorrect electricity bill generated, showing 10x normal consumption.", "Electricity", "Meter Defect", "Medium", "Negative"),
    ("Electric wire hanging dangerous and low near primary school entrance.", "Electricity", "Transformer Fire", "Emergency", "Frustrated"),
    ("Power cut scheduled without prior notice in industrial layout.", "Electricity", "Power Outage", "Medium", "Negative"),
    ("Bijli chali gayi hai 4 ghante se, transformer se dhuwa nikla hai.", "Electricity", "Transformer Fire", "Emergency", "Frustrated"),
    ("Volt-ampere drop is causing refrigerator to trip continuously.", "Electricity", "Voltage Fluctuation", "Medium", "Neutral"),
    ("Smart meter showing faulty readings after heavy rainfall.", "Electricity", "Meter Defect", "Medium", "Negative")
]

TRANSPORT_COMPLAINTS = [
    ("City bus route 45 consistently delayed by 1 hour daily during peak morning.", "Transport", "Bus Delay", "Medium", "Negative"),
    ("Potholes on Ring Road causing severe traffic jams and accidents.", "Transport", "Potholes", "High", "Frustrated"),
    ("Traffic light malfunction at Busy Cross junction creating chaotic congestion.", "Transport", "Traffic Signal", "High", "Negative"),
    ("Speed breaker unpainted and invisible at night near school zone.", "Transport", "Potholes", "High", "Negative"),
    ("Pedestrian subway flooded with rainwater, impossible to cross road.", "Transport", "Potholes", "High", "Frustrated")
]

POLICE_COMPLAINTS = [
    ("Chain snatching incident reported near central park 30 mins ago. Suspect ran away.", "Police", "Theft", "Emergency", "Frustrated"),
    ("Loud speakers playing beyond midnight illegally near residential area.", "Police", "Noise Complaint", "Medium", "Frustrated"),
    ("Illegal parking blocking emergency ambulance entry route to building.", "Police", "Traffic Violation", "High", "Frustrated"),
    ("Attempted burglary at locked house in B-Block, door lock tampered.", "Police", "Theft", "Emergency", "Frustrated")
]

HEALTH_COMPLAINTS = [
    ("Primary Health Centre doctor absent during official duty hours.", "Health", "Doctor Absence", "High", "Frustrated"),
    ("Mosquito breeding in stagnant drain water spreading Dengue/Malaria.", "Health", "Mosquito Hazard", "High", "Frustrated"),
    ("Government hospital emergency room out of basic lifesaving medicines.", "Health", "Hospital Supplies", "Emergency", "Frustrated"),
    ("Bio-medical waste discarded openly behind clinic in residential zone.", "Health", "Mosquito Hazard", "Emergency", "Frustrated")
]

MUNICIPAL_COMPLAINTS = [
    ("Garbage collection vehicle not coming for last 4 days in Block D.", "Municipal", "Garbage Pile", "High", "Frustrated"),
    ("Open manhole on main street dangerous for pedestrians and children!", "Municipal", "Open Manhole", "Emergency", "Frustrated"),
    ("Dead animal lying on public road needs immediate sanitary removal.", "Municipal", "Sanitation", "High", "Frustrated"),
    ("Kachra nahi uthaya gaya 3 din se, severe smell in entire lane.", "Municipal", "Garbage Pile", "High", "Frustrated")
]

OTHER_COMPLAINTS = [
    ("Noise pollution from industrial diesel generator running all night.", "Other", "Sanitation", "Medium", "Frustrated"),
    ("Ration card modification status inquiry pending at district portal.", "Other", "Billing Issue", "Low", "Neutral"),
    ("Consumer grievance against private cable TV service provider unresolved.", "Other", "Billing Issue", "Low", "Negative")
]

SEED_DATA = (
    WATER_COMPLAINTS + ELECTRICITY_COMPLAINTS + TRANSPORT_COMPLAINTS +
    POLICE_COMPLAINTS + HEALTH_COMPLAINTS + MUNICIPAL_COMPLAINTS + OTHER_COMPLAINTS
)

PREFIXES = [
    "Urgent complaint: ", "Help needed: ", "Attention ward officer: ", "Sir/Madam, ",
    "Calling regarding ", "Filing grievance for ", "Grievance report: ", "Citizen alert: ",
    "Kindly note ", "Issue reported: ", "Complaint registered from Ward 14: "
]

SUFFIXES = [
    " Please resolve ASAP.", " Kindly look into this immediately.", " We need urgent intervention.",
    " Expecting quick response from authorities.", " Over 100 families affected in our locality."
]

def generate_augmented_dataset(target_count=800):
    rows = []
    
    for text, category, problem_type, urgency, sentiment in SEED_DATA:
        rows.append({"text": text, "category": category, "problemType": problem_type, "urgency": urgency, "sentiment": sentiment})

    while len(rows) < target_count:
        seed = random.choice(SEED_DATA)
        text, category, problem_type, urgency, sentiment = seed[0], seed[1], seed[2], seed[3], seed[4]
        new_text = f"{random.choice(PREFIXES)}{text}{random.choice(SUFFIXES)}"
        rows.append({"text": new_text, "category": category, "problemType": problem_type, "urgency": urgency, "sentiment": sentiment})

    df = pd.DataFrame(rows)
    df = df.sample(frac=1.0, random_state=42).reset_index(drop=True)
    return df

def main():
    os.makedirs("data", exist_ok=True)
    out_path = os.path.join("data", "complaints_train.csv")
    
    print("[Dataset] Generating citizen complaints dataset (~800 samples with category & problemType)...")
    df = generate_augmented_dataset(target_count=800)
    df.to_csv(out_path, index=False, encoding="utf-8")
    print(f"[Dataset] Saved {len(df)} labeled complaints to {out_path}")
    print("\nCategory distribution:")
    print(df['category'].value_counts())
    print("\nProblemType distribution:")
    print(df['problemType'].value_counts())

if __name__ == "__main__":
    main()
