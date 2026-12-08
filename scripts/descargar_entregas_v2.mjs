/**
 * Script para descargar TODAS las entregas de un proyecto V2 desde Supabase Storage
 * en una sola carpeta local organizada por grupo.
 *
 * Uso:
 *   node scripts/descargar_entregas_v2.mjs         (descarga proyecto_1 por defecto)
 *   node scripts/descargar_entregas_v2.mjs 2       (descarga proyecto_2)
 */
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY en el archivo .env'
  );
  process.exit(1);
}

const projectId = process.argv[2] || '1';
const bucketName = 'v2-deliveries';
const rootPrefix = `proyecto_${projectId}`;
const localOutputRoot = path.resolve(process.cwd(), 'descargas', rootPrefix);

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log(`\nBuscando entregas en ${bucketName}/${rootPrefix}...`);

  const { data: groupFolders, error: listError } = await supabase.storage
    .from(bucketName)
    .list(rootPrefix, { limit: 200, sortBy: { column: 'name', order: 'asc' } });

  if (listError) {
    console.error('Error listando carpetas de grupos:', listError.message);
    process.exit(1);
  }

  if (!groupFolders || groupFolders.length === 0) {
    console.log('No hay entregas registradas todavía en esta carpeta.');
    return;
  }

  fs.mkdirSync(localOutputRoot, { recursive: true });
  let totalFiles = 0;

  for (const folder of groupFolders) {
    // En Supabase Storage, las carpetas tienen id === null
    if (!folder.name || folder.name === '.emptyFolderPlaceholder') continue;

    const remoteGroupPath = `${rootPrefix}/${folder.name}`;
    const localGroupDir = path.join(localOutputRoot, folder.name);
    fs.mkdirSync(localGroupDir, { recursive: true });

    const { data: files, error: filesError } = await supabase.storage
      .from(bucketName)
      .list(remoteGroupPath, { limit: 50 });

    if (filesError) {
      console.error(`  [ERROR] Listando ${remoteGroupPath}:`, filesError.message);
      continue;
    }

    console.log(`\n📁 ${folder.name} (${files?.length || 0} archivos)`);

    for (const file of files || []) {
      if (!file.name || file.name === '.emptyFolderPlaceholder') continue;
      const remoteFilePath = `${remoteGroupPath}/${file.name}`;

      const { data: blob, error: dlError } = await supabase.storage
        .from(bucketName)
        .download(remoteFilePath);

      if (dlError || !blob) {
        console.error(`   ✗ Error descargando ${file.name}:`, dlError?.message);
        continue;
      }

      const buffer = Buffer.from(await blob.arrayBuffer());
      const localFilePath = path.join(localGroupDir, file.name);
      fs.writeFileSync(localFilePath, buffer);
      totalFiles++;
      console.log(`   ✓ ${file.name} (${(buffer.length / 1024).toFixed(1)} KB)`);
    }
  }

  console.log(`\n✅ Descarga completa: ${totalFiles} archivos guardados en:\n   ${localOutputRoot}\n`);
}

run().catch((err) => {
  console.error('Error inesperado:', err);
  process.exit(1);
});
