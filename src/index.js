/**
 * Crop Studio Code - Main Application Module
 * Export all core modules
 */

const CropAIEngine = require('./ai-engine');
const CodeAnalyzer = require('./code-analyzer');
const BuilderAgent = require('./builder-agent');

module.exports = {
    CropAIEngine,
    CodeAnalyzer,
    BuilderAgent,
    version: '1.0.0',
    name: 'Crop Studio Code',
    shortName: 'CSC'
};
