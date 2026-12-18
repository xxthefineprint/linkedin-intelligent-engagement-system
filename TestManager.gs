// TestManager.gs — isolated synthetic fixtures, no external calls.
function createTestRecords() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName('Messages');
    if (!sh || sh.getLastColumn() !== 16) throw new Error('Unexpected Messages schema. Stop and verify headers.');
    const prefix = 'MSG-QA-V31-';
    const existing = sh.getDataRange().getValues();
    if (existing.some(r => String(r[0]).startsWith(prefix))) throw new Error('Test records already exist. Clean up before recreating.');
    const fixtures = [
      ['Alex Morgan','Technology Founder, Riyadh','Hi Jenniffer, we are building an HR technology platform in Saudi Arabia and looking for someone with experience in HR systems and recruitment automation. Would you be interested in discussing a potential collaboration?'],
      ['Sarah Mitchell','Senior Talent Acquisition Partner','Hi Jenniffer, I am recruiting for an HR Digital Transformation Specialist position in Riyadh. Would you be open to exploring this opportunity?'],
      ['Daniel Reyes','HR Executive','Hi Jenniffer, I have been applying for HR positions in the UAE without receiving interviews. Would you be able to review my CV?'],
      ['Omar Khalid','SaaS Sales Manager','Hi Jenniffer, our AI-powered recruitment platform helps HR teams reduce screening time. Would you be interested in a product demonstration?'],
      ['Maya Chen','People Operations Specialist','Hi Jenniffer, I am exploring how AI and workflow automation can improve people operations. It would be great to connect and exchange ideas.']
    ];
    const rows = fixtures.map((f,i) => {
      const id = prefix + Utilities.getUuid();
      return [id,'QA-GMAIL-'+id,'QA-CONV-'+id,'',new Date(),'[TEST] '+f[0],f[1],'Synthetic test — '+f[0],'',f[2],'','','Ready for AI','','','Synthetic QA fixture; do not send'];
    });
    sh.getRange(sh.getLastRow()+1,1,rows.length,16).setValues(rows);
    SpreadsheetApp.flush();
    console.log('Created 5 synthetic messages. Open Process tab.');
  } finally { lock.releaseLock(); }
}

function cleanupTestRecords() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const prefix = 'MSG-QA-V31-';
    const specs = [['AI_Responses',1],['Activity_Log',3],['Messages',0]];
    for (const [name,col] of specs) {
      const sh = ss.getSheetByName(name);
      if (!sh) throw new Error('Missing sheet: '+name);
    }
    for (const [name,col] of specs) {
      const sh = ss.getSheetByName(name);
      const rows = sh.getDataRange().getValues();
      for (let i=rows.length-1;i>=1;i--) {
        if (String(rows[i][col]).startsWith(prefix)) sh.deleteRow(i+1);
      }
    }
    SpreadsheetApp.flush();
    console.log('Synthetic QA messages, linked responses and matching activity rows removed.');
  } finally { lock.releaseLock(); }
}
