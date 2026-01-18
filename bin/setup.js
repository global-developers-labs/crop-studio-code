#!/usr/bin/env node

/**
 * Crop Studio Code - Setup Script
 * Runs on first installation
 */

const chalk = require('chalk');
const fs = require('fs-extra');
const path = require('path');

console.log(chalk.green(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║     🌾 CROP STUDIO CODE - SETUP 🌾                      ║
║          Installation & Configuration                    ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`));

console.log(chalk.cyan('Setting up Crop Studio Code...\n'));

// Create necessary directories
const dirs = [
    path.join(__dirname, '../projects'),
    path.join(__dirname, '../cache'),
    path.join(__dirname, '../logs')
];

dirs.forEach(dir => {
    try {
        fs.ensureDirSync(dir);
        console.log(chalk.green(`✓ Created directory: ${path.basename(dir)}`));
    } catch (error) {
        console.error(chalk.red(`✗ Failed to create directory: ${error.message}`));
    }
});

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '../.env');
if (!fs.existsSync(envPath)) {
    const envContent = `# Crop Studio Code Environment Variables
# Generated on ${new Date().toISOString()}

# AI API Configuration
CROP_AI_KEY=
CROP_AI_URL=https://api.crop-studio.io

# Language preference (en or ar)
CROP_LANGUAGE=en

# Development mode
CROP_DEV_MODE=false
`;

    try {
        fs.writeFileSync(envPath, envContent, 'utf-8');
        console.log(chalk.green('✓ Created .env configuration file'));
    } catch (error) {
        console.error(chalk.red(`✗ Failed to create .env file: ${error.message}`));
    }
}

console.log(chalk.green('\n✓ Setup completed successfully!\n'));
console.log(chalk.cyan('Next steps:'));
console.log(chalk.yellow('  1. Run: npm start'));
console.log(chalk.yellow('  2. Select "Builder with Agent" for guided setup'));
console.log(chalk.yellow('  3. Add your API key when prompted\n'));

console.log(chalk.green('Happy coding! 🚀\n'));
