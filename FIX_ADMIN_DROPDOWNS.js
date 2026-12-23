'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(process.cwd(), 'server.js');
const form = path.join(process.cwd(), 'views', 'admin', 'listing-form.ejs');
const marker = '/* ZHIWATECH_ADMIN_LOCATION_DATA_V1 */';
function fail(msg){ console.error('STOP: '+msg); process.exit(1); }
if (!fs.existsSync(file) || !fs.existsSync(form)) fail('Run this installer from the existing ZhiwaTech project folder containing server.js and views/admin/listing-form.ejs.');
const source=fs.readFileSync(file,'utf8');
const view=fs.readFileSync(form,'utf8');
if(source.includes(marker)){console.log('Already installed. No changes made.');process.exit(0)}
if(!/\badmin\s*\.\s*from\s*\(/.test(source))fail('Could not confirm the Supabase admin client is named admin. Share your server.js for a tailored fix.');
if(!view.includes('dzongkhags'))fail('The listing form does not use the dzongkhags variable. This patch is not applicable.');
const matches=[...source.matchAll(/app\s*\.\s*get\s*\(\s*(['"`])\/admin\/listings\/new\1/g)];
if(matches.length!==1)fail('Expected exactly one GET /admin/listings/new route, found '+matches.length+'. No changes made.');
const index=matches[0].index;
const patch=`${marker}
// Load locations into EJS locals before Add/Edit Listing routes.
// This does not modify login, save, media upload or deletion handlers.
app.use('/admin/listings', async (req, res, next) => {
  const p = req.path;
  if (!(req.method === 'GET' && (p === '/new' || /^\\/[^/]+\\/edit\\/?$/.test(p)))) return next();
  try {
    const { data, error } = await admin.from('dzongkhags')
      .select('id,name').eq('active', true).order('name');
    if (error) throw error;
    res.locals.dzongkhags = data || [];
    next();
  } catch (err) {
    console.error('Could not load Dzongkhags for listing form:', err);
    next(err);
  }
});

`;
const stamp=new Date().toISOString().replace(/[:.]/g,'-');
const backup=file+'.before-admin-dropdown-'+stamp;
fs.copyFileSync(file,backup);
fs.writeFileSync(file,source.slice(0,index)+patch+source.slice(index),'utf8');
console.log('Updated server.js. Backup:',path.basename(backup));
console.log('Run: node --check server.js');
