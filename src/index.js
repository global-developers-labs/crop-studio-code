/**
 * Crop Studio Code - Main Application Module
 * Export all core modules
 */

const CropAIEngine = require('./ai-engine');
const CodeAnalyzer = require('./code-analyzer');

module.exports = {
    CropAIEngine,
    CodeAnalyzer,
    version: '1.0.0',
    name: 'Crop Studio Code'
};
