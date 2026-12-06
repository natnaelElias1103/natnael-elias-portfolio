const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

const filterButtons = document.querySelectorAll('.filter-btn');
function applyFilter(selected) {
  filterButtons.forEach(item => {
    const active = item.dataset.filter === selected;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('.gallery-card').forEach(card => {
    card.hidden = selected !== 'all' && card.dataset.category !== selected;
  });
}
filterButtons.forEach(button => button.addEventListener('click', () => applyFilter(button.dataset.filter)));

const lightbox = document.querySelector('.image-lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('.lightbox-caption');
document.addEventListener('click', event => {
  const button = event.target.closest('.gallery-image');
  if (!button) return;
  const image = button.querySelector('img');
  const title = button.closest('.gallery-card').querySelector('h3').textContent;
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = title;
  lightbox.showModal();
});
lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });

// Pages CMS saves portfolio entries to content/projects.json. Netlify (or other
// Git-connected hosting) republishes the site after each GitHub commit.
async function loadCmsProjects() {
  const container = document.querySelector('#cms-projects');
  if (!container) return;
  try {
    const response = await fetch('content/projects.json', { cache: 'no-store' });
    if (!response.ok) return;
    const projects = await response.json();
    container.replaceChildren();
    projects.filter(project => project.title && project.image).forEach(project => {
      const category = String(project.category || 'other').toLowerCase();
      const card = document.createElement('article');
      card.className = 'work-card gallery-card';
      card.dataset.category = category;
      const imageButton = document.createElement('button');
      imageButton.className = 'gallery-image';
      imageButton.type = 'button';
      imageButton.setAttribute('aria-label', `View ${project.title}`);
      const image = document.createElement('img');
      image.loading = 'lazy'; image.decoding = 'async';
      image.src = project.image; image.alt = project.alt || project.title;
      const zoom = document.createElement('span'); zoom.className = 'image-zoom'; zoom.setAttribute('aria-hidden','true'); zoom.textContent = '↗';
      imageButton.append(image, zoom);
      const caption = document.createElement('div'); caption.className = 'work-caption';
      const tag = document.createElement('span'); tag.className = 'category-tag'; tag.textContent = category.replace('-', ' ').toUpperCase();
      const title = document.createElement('h3'); title.textContent = project.title;
      const description = document.createElement('p'); description.textContent = project.description || '';
      caption.append(tag, title, description); card.append(imageButton, caption); container.append(card);
    });
    applyFilter(document.querySelector('.filter-btn.active')?.dataset.filter || 'all');
  } catch (error) {
    console.info('CMS portfolio entries will appear after the site is hosted.', error);
  }
}
loadCmsProjects();
