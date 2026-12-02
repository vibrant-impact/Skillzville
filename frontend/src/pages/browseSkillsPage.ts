import {
  ListingType,
  SKILL_CATEGORIES,
  SkillCategory,
  SkillItem
} from '../models/skillzvilleModels.js';
import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';

const authService = new AuthService();
const skillDataService = new SkillDataService();

let selectedCategory: SkillCategory | 'All' = 'All';
let selectedListingType: ListingType | 'all' = 'all';
let currentSearchQuery = '';

const skillSearchInput = document.getElementById('skillSearchInput') as HTMLInputElement;
const categoryFilterSelect = document.getElementById('categoryFilterSelect') as HTMLSelectElement;
const skillsGridContainer = document.getElementById('skillsGridContainer') as HTMLElement;
const resultsCountLabel = document.getElementById('resultsCountLabel') as HTMLSpanElement;
const clearFiltersButton = document.getElementById('clearFiltersButton') as HTMLButtonElement;
const browseToastBanner = document.getElementById('browseToastBanner') as HTMLDivElement;

const navUserBadge = document.getElementById('navUserBadge') as HTMLSpanElement;
const navLogoutButton = document.getElementById('navLogoutButton') as HTMLButtonElement;

function renderNavbarSession(): void {
  const currentUser = authService.getCurrentUser();
  if (currentUser) {
    navUserBadge.textContent = `Signed in: ${currentUser.fullName}`;
    navUserBadge.classList.remove('hiddenElement');
    navLogoutButton.classList.remove('hiddenElement');
  } else {
    navUserBadge.classList.add('hiddenElement');
    navLogoutButton.classList.add('hiddenElement');
  }
}

function showBrowseToast(message: string): void {
  browseToastBanner.textContent = message;
  browseToastBanner.classList.remove('hiddenElement');
  window.setTimeout(() => {
    browseToastBanner.classList.add('hiddenElement');
  }, 3500);
}

function populateCategoryDropdown(): void {
  categoryFilterSelect.replaceChildren();
  categoryFilterSelect.add(new Option('All Categories', 'All'));

  for (const category of SKILL_CATEGORIES) {
    categoryFilterSelect.add(new Option(category, category));
  }

  categoryFilterSelect.value = selectedCategory;
}

function escapeHtml(rawText: string): string {
  const tempDiv = document.createElement('div');
  tempDiv.textContent = rawText;
  return tempDiv.innerHTML;
}

function createSkillCardElement(skill: SkillItem): HTMLElement {
  const cardArticle = document.createElement('article');
  cardArticle.className = 'skillCard';

  const typeBadgeClass =
    skill.listingType === 'offer' ? 'listingTypeBadgeOffer' : 'listingTypeBadgeRequest';
  const typeBadgeLabel = skill.listingType === 'offer' ? 'Skill Offered' : 'Want to Learn';

  const currentUser = authService.getCurrentUser();
  const isOwnListing = currentUser?.userId === skill.ownerId;
  const isPending = skill.status === 'pending';
  const isMatched = skill.status === 'matched';

  let actionButtonHtml = '';
  if (isOwnListing) {
    actionButtonHtml = `<span class="categoryBadge">Your Listing</span>`;
  } else if (isMatched) {
    actionButtonHtml = `<span class="listingTypeBadgeOffer">Swap Matched</span>`;
  } else if (isPending) {
    const requestedByLabel =
      skill.requestedByUserId === currentUser?.userId ? 'Swap Requested by You' : 'Swap Pending';
    actionButtonHtml = `<button type="button" class="secondaryButton" disabled>${requestedByLabel}</button>`;
  } else {
    actionButtonHtml = `
      <div class="demoButtonsRow">
        <a href="./contact.html?skillId=${encodeURIComponent(skill.skillId)}" class="secondaryButton">Connect</a>
        <button type="button" class="primaryButton proposeSwapButton" data-skill-id="${escapeHtml(skill.skillId)}">Propose Swap</button>
      </div>
    `;
  }

  cardArticle.innerHTML = `
    <div>
      <div class="skillCardTopBadges">
        <span class="${typeBadgeClass}">${typeBadgeLabel}</span>
        <span class="categoryBadge">${escapeHtml(skill.category)}</span>
      </div>
      <h2 class="skillCardTitle">${escapeHtml(skill.title)}</h2>
      <p class="skillTopicLine">${escapeHtml(skill.skillName)} • ${escapeHtml(skill.skillLevel)} (${skill.estimatedHours} hr)</p>
      <p class="skillDescription">${escapeHtml(skill.description)}</p>
    </div>

    <div class="skillCardFooter">
      <div>
        <strong>${escapeHtml(skill.ownerName)}</strong><br />
        <span>Posted ${escapeHtml(skill.createdDate)}</span>
      </div>
      <div>
        ${actionButtonHtml}
      </div>
    </div>
  `;

  const proposeButton = cardArticle.querySelector<HTMLButtonElement>('.proposeSwapButton');
  if (proposeButton) {
    proposeButton.addEventListener('click', async () => {
      const signedInUser = authService.getCurrentUser();
      if (!signedInUser) {
        window.location.href = './index.html';
        return;
      }

      await skillDataService.updateSkill(skill.skillId, {
        status: 'pending',
        requestedByUserId: signedInUser.userId,
        requestedByName: signedInUser.fullName,
        requestedByEmail: signedInUser.email
      });
      showBrowseToast(`Swap request sent to ${skill.ownerName} for "${skill.skillName}"!`);
      await refreshSkillGrid();
    });
  }

  return cardArticle;
}

async function refreshSkillGrid(): Promise<void> {
  const matchingSkills = await skillDataService.filterSkills({
    searchQuery: currentSearchQuery,
    category: selectedCategory,
    listingType: selectedListingType
  });

  resultsCountLabel.textContent = `Showing ${matchingSkills.length} skill ${matchingSkills.length === 1 ? 'listing' : 'listings'}`;
  skillsGridContainer.innerHTML = '';

  if (matchingSkills.length === 0) {
    skillsGridContainer.innerHTML = `
      <div class="emptyStateCard" style="grid-column: 1 / -1;">
        <h3>No matching skills found</h3>
        <p>Try clearing your search term or switching back to "All Categories".</p>
      </div>
    `;
    return;
  }

  matchingSkills.forEach((skill) => {
    const cardElement = createSkillCardElement(skill);
    skillsGridContainer.appendChild(cardElement);
  });
}

async function initializeBrowsePage(): Promise<void> {
  renderNavbarSession();
  populateCategoryDropdown();
  await refreshSkillGrid();

  categoryFilterSelect.addEventListener('change', () => {
    selectedCategory = categoryFilterSelect.value as SkillCategory | 'All';
    refreshSkillGrid();
  });

  skillSearchInput.addEventListener('input', () => {
    currentSearchQuery = skillSearchInput.value;
    refreshSkillGrid();
  });

  const typeToggleButtons = document.querySelectorAll<HTMLButtonElement>('.typeToggleButton');
  typeToggleButtons.forEach((button) => {
    button.addEventListener('click', () => {
      typeToggleButtons.forEach((btn) => btn.classList.remove('typeToggleButtonActive'));
      button.classList.add('typeToggleButtonActive');
      selectedListingType = (button.dataset.listingType as ListingType | 'all') ?? 'all';
      refreshSkillGrid();
    });
  });

  clearFiltersButton.addEventListener('click', () => {
    selectedCategory = 'All';
    selectedListingType = 'all';
    currentSearchQuery = '';
    skillSearchInput.value = '';
    categoryFilterSelect.value = 'All';

    typeToggleButtons.forEach((btn) => {
      btn.classList.toggle('typeToggleButtonActive', btn.dataset.listingType === 'all');
    });

    refreshSkillGrid();
  });

  navLogoutButton.addEventListener('click', () => {
    authService.logoutUser();
    renderNavbarSession();
    refreshSkillGrid();
  });
}

initializeBrowsePage();