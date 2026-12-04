import { SkillItem, UserProfile } from '../models/skillzvilleModels.js';
import { AuthService } from '../services/authService.js';
import { SkillDataService } from '../services/skillDataService.js';
import { initializeThemeToggle } from '../services/themeService.js';

const authService = new AuthService();
const skillDataService = new SkillDataService();

initializeThemeToggle();
const navUserBadge = document.getElementById('navUserBadge') as HTMLSpanElement;
const navLogoutButton = document.getElementById('navLogoutButton') as HTMLButtonElement;
const memberSearchInput = document.getElementById('memberSearchInput') as HTMLInputElement;
const membersGridContainer = document.getElementById('membersGridContainer') as HTMLElement;
const memberProfileSpotlight = document.getElementById('memberProfileSpotlight') as HTMLElement;

// Cache loaded users and skills for local member searches.
let allUsers: UserProfile[] = [];
let allSkills: SkillItem[] = [];

// Convert text to HTML-escaped text for use in generated markup.
function escapeHtml(rawText: string): string {
  const tempDiv = document.createElement('div');
  tempDiv.textContent = rawText;
  return tempDiv.innerHTML;
}

// Use up to two name initials when no profile image URL is provided.
function getInitials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

// Reflect the current session in the navigation controls.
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

// Show the selected member’s bio, teaching offers and learning requests.
function renderMemberSpotlight(member: UserProfile): void {
  const currentUser = authService.getCurrentUser();
  const isSelf = currentUser?.userId === member.userId;
  const memberOffers = allSkills.filter(
    (skill) => skill.ownerId === member.userId && skill.listingType === 'offer'
  );
  const memberRequests = allSkills.filter(
    (skill) => skill.ownerId === member.userId && skill.listingType === 'request'
  );

  const offersHtml =
    memberOffers.length > 0
      ? memberOffers
          .map(
            (skill) =>
              `<span class="categoryBadge">${escapeHtml(skill.skillName)} (${escapeHtml(skill.skillLevel)})</span>`
          )
          .join(' ')
      : '<span>No teaching offers posted yet.</span>';

  const requestsHtml =
    memberRequests.length > 0
      ? memberRequests
          .map((skill) => `<span class="listingTypeBadgeRequest">${escapeHtml(skill.skillName)}</span>`)
          .join(' ')
      : '<span>No learning requests posted yet.</span>';

  // Avoid offering a connection action on the signed-in user’s own profile.
  const connectActionHtml = isSelf
    ? `<span class="categoryBadge">Your Profile</span>`
    : `<a href="./contact.html?userId=${encodeURIComponent(member.userId)}" class="primaryButton" style="text-decoration:none;">Connect with ${escapeHtml(member.fullName)}</a>`;

  // Render a profile photo when an avatar URL exists; otherwise show initials.
  memberProfileSpotlight.innerHTML = `
    <div class="sectionHeading" style="margin-bottom:0.75rem;">
      <div style="display:flex;align-items:center;gap:1rem;">
        <div class="memberAvatarCircle">
  ${member.avatarUrl
    ? `<img src="${escapeHtml(member.avatarUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`
    : escapeHtml(getInitials(member.fullName))}
</div>
        <div>
          <p class="eyebrow" style="margin-bottom:0.2rem;">MEMBER PROFILE</p>
          <h2 class="pageHeading" style="font-size:1.5rem;">${escapeHtml(member.fullName)}</h2>
          <p class="pageSubheading" style="font-size:0.9rem;">${escapeHtml(member.email)} · Joined ${escapeHtml(member.joinedDate)}</p>
        </div>
      </div>
      <div class="demoButtonsRow">
        ${connectActionHtml}
        <button type="button" id="closeSpotlightButton" class="secondaryButton">Close Bio</button>
      </div>
    </div>
    <p class="skillDescription" style="margin-bottom:1rem;">${escapeHtml(member.bio || 'Ready to swap skills in Skillzville!')}</p>
    <div style="display:grid;gap:0.65rem;">
      <div><strong>Skills Offered:</strong> <div class="categoryPillsRow" style="margin-top:0.35rem;">${offersHtml}</div></div>
      <div><strong>Want to Learn:</strong> <div class="categoryPillsRow" style="margin-top:0.35rem;">${requestsHtml}</div></div>
    </div>
  `;

  memberProfileSpotlight.classList.remove('hiddenElement');
  memberProfileSpotlight.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  document.getElementById('closeSpotlightButton')?.addEventListener('click', () => {
    memberProfileSpotlight.classList.add('hiddenElement');
  });
}

// Search member names, bios and associated skill text without another fetch.
function renderMembersGrid(searchTerm = ''): void {
  const normalizedQuery = searchTerm.trim().toLowerCase();
  const currentUser = authService.getCurrentUser();

  const visibleUsers = allUsers.filter((user) => {
    if (!normalizedQuery) return true;
    const userSkillText = allSkills
      .filter((s) => s.ownerId === user.userId)
      .map((s) => `${s.skillName} ${s.title} ${s.category}`)
      .join(' ')
      .toLowerCase();

    return (
      user.fullName.toLowerCase().includes(normalizedQuery) ||
      user.bio.toLowerCase().includes(normalizedQuery) ||
      userSkillText.includes(normalizedQuery)
    );
  });

  membersGridContainer.replaceChildren();

  if (visibleUsers.length === 0) {
    membersGridContainer.innerHTML = `
      <div class="emptyStateCard" style="grid-column: 1 / -1;">
        <h3>No matching members found</h3>
        <p>Try searching by a different name or skill keyword.</p>
      </div>
    `;
    return;
  }

  // Build each member card with skill counts and a photo or initials fallback.
  for (const member of visibleUsers) {
    const memberSkills = allSkills.filter((skill) => skill.ownerId === member.userId);
    const offerCount = memberSkills.filter((s) => s.listingType === 'offer').length;
    const learnCount = memberSkills.filter((s) => s.listingType === 'request').length;
    const isSelf = currentUser?.userId === member.userId;

    const card = document.createElement('article');
    card.className = 'skillCard';
    card.innerHTML = `
      <div>
        <div class="skillCardTopBadges">
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <div class="memberAvatarCircle">
  ${member.avatarUrl
    ? `<img src="${escapeHtml(member.avatarUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`
    : escapeHtml(getInitials(member.fullName))}
</div>
            <div>
              <h2 class="skillCardTitle" style="margin-bottom:0.1rem;">${escapeHtml(member.fullName)}</h2>
              <span style="font-size:0.8rem;color:#526579;">Joined ${escapeHtml(member.joinedDate)}</span>
            </div>
          </div>
          ${isSelf ? '<span class="categoryBadge">You</span>' : ''}
        </div>
        <p class="skillTopicLine">${offerCount} Teaching · ${learnCount} Learning</p>
        <p class="skillDescription">${escapeHtml(member.bio || 'Ready to swap skills in Skillzville!')}</p>
      </div>
      <div class="skillCardFooter">
        <button type="button" class="secondaryButton viewBioButton">View Bio & Skills</button>
        ${
          isSelf
            ? ''
            : `<a href="./contact.html?userId=${encodeURIComponent(member.userId)}" class="primaryButton" style="text-decoration:none;padding:0.6rem 0.95rem;font-size:0.88rem;">Connect</a>`
        }
      </div>
    `;

    card.querySelector('.viewBioButton')?.addEventListener('click', () => {
      renderMemberSpotlight(member);
    });

    membersGridContainer.append(card);
  }
}

// Load member and skill data, then enable directory search and profile navigation.
async function initializeMembersPage(): Promise<void> {
  renderNavbarSession();
  navLogoutButton.addEventListener('click', () => {
    authService.logoutUser();
    renderNavbarSession();
    renderMembersGrid(memberSearchInput.value);
  });

  const [usersResponse, skillsList] = await Promise.all([
    fetch('/api/users').then((res) => res.json() as Promise<UserProfile[]>),
    skillDataService.getAllSkills()
  ]);

  allUsers = usersResponse;
  allSkills = skillsList;

  // Open a specific profile when arriving from a link with a user ID.
  const focusedUserId = new URLSearchParams(window.location.search).get('userId');
  if (focusedUserId) {
    const targetMember = allUsers.find((u) => u.userId === focusedUserId);
    if (targetMember) {
      renderMemberSpotlight(targetMember);
    }
  }

  renderMembersGrid();

  memberSearchInput.addEventListener('input', () => {
    renderMembersGrid(memberSearchInput.value);
  });
}

initializeMembersPage().catch(() => {
  membersGridContainer.textContent = 'Unable to load community members.';
});