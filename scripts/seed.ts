import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Medicine } from '../backend/src/models/Medicine';
import { Category } from '../backend/src/models/Category';

dotenv.config({ path: '../backend/.env' });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/pharmalink';

const prefixes = ['Amoxi', 'Para', 'Ibu', 'Dolo', 'Aspi', 'Cardio', 'Neuro', 'Gastro', 'Pneumo', 'Derma'];
const suffixes = ['cillin', 'cetamol', 'profen', 'pride', 'statin', 'zole', 'pine', 'sartan', 'mide', 'xime'];
const forms = ['Comprimé', 'Sirop', 'Gélule', 'Injection', 'Pommade', 'Suppositoire', 'Gouttes'];
const strengths = ['500mg', '1000mg', '250mg', '50mg', '10mg', '5mg', '20mg'];
const categoriesData = [
  { name: 'Antibiotiques', description: 'Médicaments contre les infections bactériennes' },
  { name: 'Antalgiques', description: 'Médicaments contre la douleur' },
  { name: 'Anti-inflammatoires', description: 'Médicaments contre l\'inflammation' },
  { name: 'Cardiologie', description: 'Médicaments pour le cœur' },
  { name: 'Gastro-entérologie', description: 'Médicaments pour l\'estomac et les intestins' }
];

const generateMedicines = (categories: any[], count: number) => {
  const medicines = [];
  for (let i = 0; i < count; i++) {
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    const form = forms[Math.floor(Math.random() * forms.length)];
    const strength = strengths[Math.floor(Math.random() * strengths.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    
    medicines.push({
      name: `${prefix}${suffix} ${form} ${strength}`,
      genericName: `${prefix.toLowerCase()}${suffix.toLowerCase()}`,
      category: category._id,
      manufacturer: 'SAIDAL', // Algerian national manufacturer
      strength: strength,
      dosageForm: form,
      prescriptionRequired: Math.random() > 0.5,
      description: `Description pour ${prefix}${suffix}. Utilisé pour traiter diverses affections.`,
      sideEffects: ['Nausées', 'Maux de tête', 'Somnolence'],
      status: 'active'
    });
  }
  return medicines;
};

const seed = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to database.');

    console.log('Clearing existing categories and medicines...');
    await Category.deleteMany({});
    await Medicine.deleteMany({});

    console.log('Seeding categories...');
    const createdCategories = await Category.insertMany(categoriesData);
    
    console.log('Generating 1000 realistic medicines...');
    const medicinesData = generateMedicines(createdCategories, 1000);
    
    console.log('Seeding medicines in chunks...');
    const chunkSize = 100;
    for (let i = 0; i < medicinesData.length; i += chunkSize) {
      const chunk = medicinesData.slice(i, i + chunkSize);
      await Medicine.insertMany(chunk);
      console.log(`Seeded ${i + chunk.length} medicines...`);
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seed();
