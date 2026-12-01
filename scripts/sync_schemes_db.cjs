const fs = require('fs');
const path = require('path');

// Load current schemes database
const { SCHEMES_DATABASE } = require('../src/data/schemesDatabase.ts');

console.log(`Loaded ${SCHEMES_DATABASE.length} schemes.`);

// Renumber schemes sequentially to eliminate any duplicate IDs
for (let i = 0; i < SCHEMES_DATABASE.length; i++) {
  SCHEMES_DATABASE[i].id = i + 1;
}

// Generate TypeScript file
const tsContent = `// Indian Government Schemes Dataset 2025 (Hugging Face / SmartDuke Technologies)
// Imported & structured for AapThozhi multilingual citizen matching

export interface SchemeDatabaseRecord {
  id: number;
  slug_id?: string;
  scheme_name: string;
  category: string;
  who_is_it_for: string;
  main_benefit: string;
  documents_needed: string;
  how_to_apply: string;
  keywords: string[];
  state?: string;
  official_url?: string;
}

export const SCHEMES_DATABASE: SchemeDatabaseRecord[] = ${JSON.stringify(SCHEMES_DATABASE, null, 2)};
`;

fs.writeFileSync(path.join(__dirname, '../src/data/schemesDatabase.ts'), tsContent, 'utf8');
console.log('Updated src/data/schemesDatabase.ts');

// Write public JSON datasets
fs.writeFileSync(path.join(__dirname, '../public/data/schemesDatabase.json'), JSON.stringify(SCHEMES_DATABASE, null, 2), 'utf8');
console.log('Updated public/data/schemesDatabase.json');

fs.writeFileSync(path.join(__dirname, '../public/all_schemes.json'), JSON.stringify(SCHEMES_DATABASE, null, 2), 'utf8');
console.log('Updated public/all_schemes.json');
