/**
 * QuickTake Landing Page - Interactive Scripts
 */

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#' && document.querySelector(href)) {
      e.preventDefault();
      const target = document.querySelector(href);
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

      // Close mobile menu if open
      closeMobileMenu();
    }
  });
});

// Mobile menu toggle (for future mobile navigation)
function closeMobileMenu() {
  // Placeholder for mobile menu functionality
}

// Scroll animations for elements
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animation = 'slideUp 0.6s ease forwards';
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe feature cards, steps, etc.
document.querySelectorAll('.feature-card, .step, .detail-item, .faq-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  observer.observe(el);
});

// Add slide-up animation
const style = document.createElement('style');
style.textContent = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }

  .download-icon {
    animation: pulse 2s infinite;
  }
`;
document.head.appendChild(style);

// Download button tracking
document.querySelector('a[download]')?.addEventListener('click', (e) => {
  console.log('QuickTake DMG download started');
  // Could send analytics event here
});

// Handle FAQ accordion state
document.querySelectorAll('.faq-checkbox').forEach(checkbox => {
  checkbox.addEventListener('change', (e) => {
    const faqItem = e.target.closest('.faq-item');
    const isOpen = e.target.checked;

    // Close other FAQ items if desired (optional)
    // document.querySelectorAll('.faq-checkbox').forEach(cb => {
    //   if (cb !== checkbox) cb.checked = false;
    // });

    console.log(`FAQ item ${isOpen ? 'opened' : 'closed'}`);
  });
});

// Highlight current navigation section on scroll
window.addEventListener('scroll', () => {
  let current = '';
  const sections = document.querySelectorAll('section[id]');

  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    if (window.scrollY >= sectionTop - 200) {
      current = section.getAttribute('id');
    }
  });

  // Update nav links
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = 'var(--primary-color)';
    } else {
      link.style.color = 'var(--text-gray)';
    }
  });
});

// Prevent download of DMG in demo (remove this in production)
document.addEventListener('DOMContentLoaded', () => {
  const downloadBtn = document.querySelector('a[download]');
  if (downloadBtn && !downloadBtn.hasAttribute('data-real-download')) {
    downloadBtn.addEventListener('click', (e) => {
      // In production, replace this with actual DMG file
      const isDemoMode = !downloadBtn.getAttribute('href')?.includes('http');
      if (isDemoMode) {
        e.preventDefault();
        alert('Cette est une démo. Le lien de téléchargement DMG sera disponible lors du lancement officiel.');
      }
    });
  }
});

// Check if JavaScript is enabled and show message if not
console.log('QuickTake Landing Page - JavaScript loaded successfully');

// Keyboard accessibility enhancements
document.addEventListener('keydown', (e) => {
  // Close FAQ on Escape
  if (e.key === 'Escape') {
    document.querySelectorAll('.faq-checkbox:checked').forEach(checkbox => {
      checkbox.checked = false;
    });
  }
});

// Scroll to top button (optional enhancement)
const scrollButton = document.createElement('button');
scrollButton.innerHTML = '↑';
scrollButton.style.cssText = `
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: var(--primary-color);
  color: white;
  border: none;
  cursor: pointer;
  font-size: 1.5rem;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
`;

document.body.appendChild(scrollButton);

window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    scrollButton.style.opacity = '1';
    scrollButton.style.pointerEvents = 'auto';
  } else {
    scrollButton.style.opacity = '0';
    scrollButton.style.pointerEvents = 'none';
  }
});

scrollButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Add hover effect to buttons
document.querySelectorAll('.btn').forEach(button => {
  button.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-2px)';
  });

  button.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0)';
  });
});

// Performance metrics logging
window.addEventListener('load', () => {
  if (window.performance) {
    const perfData = window.performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    console.log('Page Load Time: ' + pageLoadTime + 'ms');
  }
});
