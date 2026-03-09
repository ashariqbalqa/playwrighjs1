require('dotenv').config();
const { GmailHelper } = require('../utilities/gmailHelper');

async function main() {
  try {
    console.log('\n📊 Gmail Email Count Report\n');
    console.log('═'.repeat(50));
    
    const gmailHelper = new GmailHelper();
    
    // Get accurate counts using labels API
    const inboxCounts = await gmailHelper.getLabelCount('INBOX');
    const starredCounts = await gmailHelper.getLabelCount('STARRED');
    
    console.log(`\n📧 All messages: ${inboxCounts.total}`);
    console.log(`📥 Inbox: ${inboxCounts.total}`);
    console.log(`📊 Unread: ${inboxCounts.unread}`);
    console.log(`⭐ Starred: ${starredCounts.total}`);
    console.log(`🧵 Threads: ${inboxCounts.threads}`);
    
    console.log('\n' + '═'.repeat(50));
    console.log('\n✅ Done.\n');
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

main();
