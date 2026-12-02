import { SkillItem } from '../models/skillzvilleModels.js';
import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';

const authService = new AuthService();
const skillDataService = new SkillDataService();

function getRequiredElement<T extends HTMLElement>(elementId: string): T {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Missing required DOM element: #${elementId}`);
  }
  return element as T;
}

async function initializeDashboardPage(): Promise<void> {
  const currentUser = authService.getCurrentUser();
  if (!currentUser) {
    window.location.replace('./index.html');
    return;
  }

  const welcomeHeading = getRequiredElement<HTMLHeadingElement>('welcome');
  const navUserBadge = getRequiredElement<HTMLSpanElement>('navUserBadge');
  const navLogoutButton = getRequiredElement<HTMLButtonElement>('navLogoutButton');
  const totalCountElement = getRequiredElement<HTMLElement>('total');
  const offersCountElement = getRequiredElement<HTMLElement>('offers');
  const requestsCountElement = getRequiredElement<HTMLElement>('requests');
  const feedbackElement = getRequiredElement<HTMLParagraphElement>('feedback');
  const mySkillsGrid = getRequiredElement<HTMLElement>('mySkills');

  welcomeHeading.textContent = `Welcome, ${currentUser.fullName}!`;
  navUserBadge.textContent = `Signed in: ${currentUser.fullName}`;
  navUserBadge.classList.remove('hiddenElement');
  navLogoutButton.classList.remove('hiddenElement');
  navLogoutButton.addEventListener('click', () => {
    authService.logoutUser();
    window.location.href = './index.html';
  });

  async function renderDashboardSkills(): Promise<void> {
    const { offeredSkills, requestedSkills } = await skillDataService.getSkillsByOwner(
      currentUser!.userId
    );
    const ownedSkills = [...offeredSkills, ...requestedSkills];

    totalCountElement.textContent = String(ownedSkills.length);
    offersCountElement.textContent = String(offeredSkills.length);
    requestsCountElement.textContent = String(requestedSkills.length);

    mySkillsGrid.replaceChildren();

    if (ownedSkills.length === 0) {
      mySkillsGrid.textContent = 'No skills yet. Post your first skill!';
      return;
    }

    for (const skill of ownedSkills) {
      mySkillsGrid.append(createDashboardSkillCard(skill));
    }
  }

  function createDashboardSkillCard(skill: SkillItem): HTMLElement {
    const cardArticle = document.createElement('article');
    cardArticle.className = 'skillCard';

    const titleHeading = document.createElement('h3');
    titleHeading.textContent = skill.title;

    const categoryLine = document.createElement('p');
    categoryLine.textContent = `${skill.skillName} · ${skill.category}`;

    const metaBadgeLine = document.createElement('p');
    const modeLabel = skill.listingType === 'offer' ? 'Teach' : 'Learn';
    metaBadgeLine.textContent = `${skill.skillLevel} · ${modeLabel} · ${skill.estimatedHours} hours`;

    const descriptionParagraph = document.createElement('p');
    descriptionParagraph.textContent = skill.description;

    cardArticle.append(titleHeading, categoryLine, metaBadgeLine, descriptionParagraph);

    if (skill.status === 'pending' && skill.requestedByName) {
      const requestBanner = document.createElement('div');
      requestBanner.className = 'feedbackBanner feedbackSuccess';
      requestBanner.textContent = `Incoming Swap Request from ${skill.requestedByName} (${skill.requestedByEmail ?? 'member'})`;
      cardArticle.append(requestBanner);
    } else if (skill.status === 'matched' && skill.requestedByName) {
      const matchedBanner = document.createElement('div');
      matchedBanner.className = 'feedbackBanner feedbackSuccess';
      matchedBanner.textContent = `Matched with ${skill.requestedByName} (${skill.requestedByEmail ?? 'member'})`;
      cardArticle.append(matchedBanner);
    }

    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'dashboardActions';

    if (skill.status === 'pending') {
      const acceptButton = document.createElement('button');
      acceptButton.type = 'button';
      acceptButton.className = 'primaryButton';
      acceptButton.textContent = 'Accept Swap';
      acceptButton.addEventListener('click', async () => {
        acceptButton.disabled = true;
        try {
          await skillDataService.updateSkill(skill.skillId, { status: 'matched' });
          feedbackElement.textContent = `Accepted swap request for "${skill.title}"!`;
          await renderDashboardSkills();
        } catch {
          feedbackElement.textContent = 'Unable to accept swap request.';
          acceptButton.disabled = false;
        }
      });

      const declineButton = document.createElement('button');
      declineButton.type = 'button';
      declineButton.className = 'outlineDangerButton';
      declineButton.textContent = 'Decline';
      declineButton.addEventListener('click', async () => {
        declineButton.disabled = true;
        try {
          await skillDataService.updateSkill(skill.skillId, {
            status: 'available',
            requestedByUserId: null,
            requestedByName: null,
            requestedByEmail: null
          });
          feedbackElement.textContent = `Declined swap request for "${skill.title}".`;
          await renderDashboardSkills();
        } catch {
          feedbackElement.textContent = 'Unable to decline swap request.';
          declineButton.disabled = false;
        }
      });

      actionsContainer.append(acceptButton, declineButton);
    }

    const editLink = document.createElement('a');
    editLink.className = 'secondaryButton';
    editLink.textContent = 'Edit';
    editLink.href = `./postSkill.html?id=${encodeURIComponent(skill.skillId)}`;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'outlineDangerButton';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', async () => {
      if (!window.confirm(`Delete ${skill.title}?`)) {
        return;
      }
      deleteButton.disabled = true;
      try {
        await skillDataService.deleteSkill(skill.skillId);
        await renderDashboardSkills();
        feedbackElement.textContent = 'Skill deleted.';
      } catch {
        feedbackElement.textContent = 'Unable to delete skill.';
        deleteButton.disabled = false;
      }
    });

    actionsContainer.append(editLink, deleteButton);
    cardArticle.append(actionsContainer);

    return cardArticle;
  }

  await renderDashboardSkills();
}

initializeDashboardPage().catch(() => {
  const feedbackElement = document.getElementById('feedback');
  if (feedbackElement) {
    feedbackElement.textContent = 'Unable to load dashboard. Check the local server.';
  }
});