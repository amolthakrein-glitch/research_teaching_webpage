(async () => {
  const files = document.getElementById('files');
  const status = document.getElementById('file-status');
  const worksheet = 'materials/class6-math/class6-math_fractions-addition-and-subtrac_worksheet_20260718-2143_questions.pdf';

  function addFile(section, name, bytes, path, local) {
    const row = document.createElement('div');
    row.className = 'resource';
    const text = document.createElement('strong');
    text.textContent = path === worksheet ? 'Adding and subtracting fractions' : name;
    const download = document.createElement(local ? 'a' : 'button');
    download.className = 'link';
    download.textContent = ['Download', Portal.formatSize(bytes)].filter(Boolean).join(' · ');
    if (local) {
      download.href = path.split('/').map(encodeURIComponent).join('/');
      download.download = path.split('/').pop();
    } else {
      download.addEventListener('click', async () => {
        download.disabled = true;
        try {
          const result = await Portal.getDownloadUrl(path);
          if (result.error) throw new Error(result.error);
          location.assign(result.data);
        } catch {
          status.textContent = 'Download failed. Please retry or contact Dr. Thakre.';
        } finally {
          download.disabled = false;
        }
      });
    }
    row.append(text, download);
    section.append(row);
  }

  function group(track, entries, local) {
    if (!entries.length) return;
    const section = document.createElement('section');
    const title = document.createElement('h3');
    title.textContent = track === 'common' ? 'Shared resources' : Portal.trackLabel(track);
    section.append(title);
    for (const entry of entries) {
      if (local) {
        // Match publish_materials.py's folder structure and keep Unicode filenames.
        const [root, folder, filename, extra] = entry.file.split('/');
        if (root !== 'materials' || folder !== track || !folder || folder.startsWith('.') ||
            !filename || filename.startsWith('.') || extra !== undefined || entry.file.includes('\\')) {
          throw new Error('Invalid material path.');
        }
      }
      addFile(section, entry.name, local ? entry.size : entry.metadata?.size,
        local ? entry.file : entry.path, local);
    }
    files.append(section);
  }

  try {
    if (Portal.LOCAL_MODE) {
      if (location.protocol === 'file:') {
        // Local browsers generally block fetch from file URLs.
        group('class6-math', [{file: worksheet, size: 50107}], true);
        status.textContent = 'Offline preview. The published site loads the full library.';
        return;
      }
      const manifest = await Portal.fetchManifest();
      for (const [track, entries] of Object.entries(manifest)) group(track, entries, true);
    } else {
      if (!Portal.isConfigured()) {
        Portal.showUnconfiguredBanner();
        status.textContent = '';
        return;
      }
      await Portal.prepareClient();
      let tracks;
      if (Portal.OPEN_ACCESS) {
        tracks = Object.keys(await Portal.fetchManifest());
      } else {
        const session = await Portal.requireSession();
        if (!session) return;
        const student = await Portal.loadStudent(session.user.id);
        if (student.error) throw new Error(student.error);
        tracks = [student.data.class_track, 'common'];
        document.getElementById('student-name').textContent = student.data.full_name;
        const logout = document.getElementById('logout-btn');
        logout.hidden = false;
        logout.addEventListener('click', Portal.logout);
      }
      for (const track of tracks) {
        const result = await Portal.listFiles(track);
        if (result.error) throw new Error(result.error);
        group(track, result.data, false);
      }
    }
    status.textContent = files.childElementCount ? '' : 'No worksheets published yet.';
  } catch {
    status.textContent = 'Could not load all materials. ';
    const retry = document.createElement('button');
    retry.className = 'link';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => location.reload());
    status.append(retry);
  }
})();
