// Title case function that capitalizes all words except prepositions, articles, and conjunctions
// Unless they are the first or last word

const lowercaseWords = new Set([
  // Articles
  'a', 'an', 'the',
  // Conjunctions
  'and', 'but', 'or', 'nor', 'for', 'yet', 'so',
  // Prepositions (common ones)
  'at', 'by', 'for', 'in', 'of', 'on', 'to', 'up', 'as',
  'from', 'into', 'like', 'over', 'with', 'upon', 'about',
  'after', 'against', 'along', 'among', 'around', 'before',
  'behind', 'below', 'beneath', 'beside', 'between', 'beyond',
  'during', 'except', 'inside', 'outside', 'through', 'toward',
  'under', 'until', 'within', 'without'
]);

function toTitleCase(str) {
  if (!str) return '';
  
  return str.split(' ').map((word, index, array) => {
    // Preserve acronyms and special cases
    if (word === word.toUpperCase() && word.length > 1) {
      return word; // Keep acronyms like USA, CEO
    }
    
    // Always capitalize first and last word
    if (index === 0 || index === array.length - 1) {
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }
    
    // Check if it's a lowercase word
    if (lowercaseWords.has(word.toLowerCase())) {
      return word.toLowerCase();
    }
    
    // Capitalize normally
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }).join(' ');
}

module.exports = { toTitleCase };