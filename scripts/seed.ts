import { db, families, members } from "../lib/db";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function seed() {
  console.log("🌱 Starting database seed...");

  try {
    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log("Clearing existing data...");
    await db.delete(members);
    await db.delete(families);

    // Insert test families
    console.log("Creating families...");
    const familiesData = [
      {
        familyName: "Cohen Family",
        addressLine1: "123 Main Street",
        city: "Brooklyn",
        state: "NY",
        zipCode: "11201",
        homePhone: "(718) 555-0101",
        email: "cohen.family@email.com",
        status: "active",
        notes: "Long-time members, very active in community",
      },
      {
        familyName: "Levy Family", 
        addressLine1: "456 Oak Avenue",
        addressLine2: "Apt 2B",
        city: "Queens",
        state: "NY",
        zipCode: "11375",
        homePhone: "(718) 555-0102",
        email: "levy@email.com",
        status: "active",
        notes: "New members as of last year",
      },
      {
        familyName: "Goldstein Family",
        addressLine1: "789 Park Place",
        city: "Manhattan",
        state: "NY",
        zipCode: "10021",
        homePhone: "(212) 555-0103",
        email: "goldstein.home@email.com",
        status: "active",
      },
      {
        familyName: "Durantt Family",
        addressLine1: "100 Test Street",
        city: "Brooklyn",
        state: "NY",
        zipCode: "11230",
        homePhone: "(718) 555-1234",
        email: "yourfamily@email.com",
        status: "active",
        notes: "Test family for development",
      },
    ];

    const insertedFamilies = await db.insert(families).values(familiesData).returning();
    console.log(`✅ Created ${insertedFamilies.length} families`);

    // Insert test members
    console.log("Creating members...");
    const membersData = [
      // Cohen Family Members
      {
        familyId: insertedFamilies[0].id,
        firstName: "David",
        lastName: "Cohen",
        hebrewFirstName: "דוד",
        hebrewLastName: "כהן",
        birthDate: "1975-03-15",
        email: "david.cohen@email.com",
        mobilePhone: "(718) 555-0201",
        gender: "male",
        memberType: "adult",
        relationshipToHead: "head",
      },
      {
        familyId: insertedFamilies[0].id,
        firstName: "Sarah",
        lastName: "Cohen",
        hebrewFirstName: "שרה",
        hebrewLastName: "כהן",
        birthDate: "1977-07-22",
        email: "sarah.cohen@email.com",
        mobilePhone: "(718) 555-0202",
        gender: "female",
        memberType: "adult",
        relationshipToHead: "spouse",
      },
      {
        familyId: insertedFamilies[0].id,
        firstName: "Rachel",
        lastName: "Cohen",
        hebrewFirstName: "רחל",
        hebrewLastName: "כהן",
        birthDate: "2005-11-08",
        email: "rachel.cohen@email.com",
        mobilePhone: "(718) 555-0203",
        gender: "female",
        memberType: "child",
        relationshipToHead: "child",
      },
      {
        familyId: insertedFamilies[0].id,
        firstName: "Jacob",
        lastName: "Cohen",
        hebrewFirstName: "יעקב",
        hebrewLastName: "כהן",
        birthDate: "2008-04-20",
        gender: "male",
        memberType: "child",
        relationshipToHead: "child",
      },

      // Levy Family Members
      {
        familyId: insertedFamilies[1].id,
        firstName: "Michael",
        lastName: "Levy",
        hebrewFirstName: "מיכאל",
        hebrewLastName: "לוי",
        birthDate: "1980-06-10",
        email: "michael.levy@email.com",
        mobilePhone: "(718) 555-0204",
        gender: "male",
        memberType: "adult",
        relationshipToHead: "head",
      },
      {
        familyId: insertedFamilies[1].id,
        firstName: "Rebecca",
        lastName: "Levy",
        hebrewFirstName: "רבקה",
        hebrewLastName: "לוי",
        birthDate: "1982-09-25",
        email: "rebecca.levy@email.com",
        mobilePhone: "(718) 555-0205",
        gender: "female",
        memberType: "adult",
        relationshipToHead: "spouse",
      },
      {
        familyId: insertedFamilies[1].id,
        firstName: "Daniel",
        lastName: "Levy",
        hebrewFirstName: "דניאל",
        hebrewLastName: "לוי",
        birthDate: "2010-12-15",
        gender: "male",
        memberType: "child",
        relationshipToHead: "child",
      },

      // Goldstein Family Members
      {
        familyId: insertedFamilies[2].id,
        firstName: "Abraham",
        lastName: "Goldstein",
        hebrewFirstName: "אברהם",
        hebrewLastName: "גולדשטיין",
        birthDate: "1945-02-28",
        email: "abraham.goldstein@email.com",
        mobilePhone: "(212) 555-0206",
        gender: "male",
        memberType: "adult",
        relationshipToHead: "head",
      },
      {
        familyId: insertedFamilies[2].id,
        firstName: "Miriam",
        lastName: "Goldstein",
        hebrewFirstName: "מרים",
        hebrewLastName: "גולדשטיין",
        birthDate: "1948-05-12",
        email: "miriam.goldstein@email.com",
        gender: "female",
        memberType: "adult",
        relationshipToHead: "spouse",
      },

      // Your Test Family Members
      {
        familyId: insertedFamilies[3].id,
        firstName: "Test",
        lastName: "Parent",
        hebrewFirstName: "טסט",
        hebrewLastName: "הורה",
        birthDate: "1985-01-01",
        email: "test.parent@email.com",
        mobilePhone: "(718) 555-9999",
        gender: "male",
        memberType: "adult",
        relationshipToHead: "head",
        notes: "Primary test account holder",
      },
      {
        familyId: insertedFamilies[3].id,
        firstName: "Test",
        lastName: "Spouse",
        hebrewFirstName: "טסט",
        hebrewLastName: "בן זוג",
        birthDate: "1987-06-15",
        email: "test.spouse@email.com",
        mobilePhone: "(718) 555-9998",
        gender: "female",
        memberType: "adult",
        relationshipToHead: "spouse",
      },
      {
        familyId: insertedFamilies[3].id,
        firstName: "Test",
        lastName: "Child",
        hebrewFirstName: "טסט",
        hebrewLastName: "ילד",
        birthDate: "2015-03-20",
        gender: "male",
        memberType: "child",
        relationshipToHead: "child",
      },
    ];

    const insertedMembers = await db.insert(members).values(membersData).returning();
    console.log(`✅ Created ${insertedMembers.length} members`);

    console.log("\n🎉 Database seeded successfully!");
    console.log("\nYou can now:");
    console.log("1. Go to http://localhost:3000/families to see the families");
    console.log("2. Click on any family to see its members");
    console.log("3. Add more members using the 'Add Member' button");
    console.log("4. Import more families using the CSV import feature");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }

  process.exit(0);
}

seed();