import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import ApartmentIcon from '@mui/icons-material/ApartmentOutlined';
import StudentsIcon from '@mui/icons-material/SchoolOutlined';
import TeachersIcon from '@mui/icons-material/CoPresentOutlined';
import ParentsIcon from '@mui/icons-material/FamilyRestroomOutlined';
import UsersIcon from '@mui/icons-material/ManageAccountsOutlined';
import ClassesIcon from '@mui/icons-material/MeetingRoomOutlined';
import LearningAreasIcon from '@mui/icons-material/CategoryOutlined';
import TimetablesIcon from '@mui/icons-material/CalendarMonthOutlined';
import AttendanceIcon from '@mui/icons-material/FactCheckOutlined';
import AssignmentsIcon from '@mui/icons-material/AssignmentOutlined';
import SchemesIcon from '@mui/icons-material/AccountTreeOutlined';
import LessonPlansIcon from '@mui/icons-material/EventNoteOutlined';
import NotesIcon from '@mui/icons-material/StickyNote2Outlined';
import ResourcesIcon from '@mui/icons-material/LocalLibraryOutlined';
import AssessmentsIcon from '@mui/icons-material/QuizOutlined';
import MarkbookIcon from '@mui/icons-material/GradingOutlined';
import MeritListIcon from '@mui/icons-material/EmojiEventsOutlined';
import ReportCardsIcon from '@mui/icons-material/DescriptionOutlined';
import ProgressIcon from '@mui/icons-material/TrendingUpOutlined';
import MessagesIcon from '@mui/icons-material/ForumOutlined';
import NoticesIcon from '@mui/icons-material/SendOutlined';
import AnnouncementsIcon from '@mui/icons-material/CampaignOutlined';
import NotificationsLogIcon from '@mui/icons-material/HistoryOutlined';
import FeesIcon from '@mui/icons-material/PaymentsOutlined';
import AcademicPeriodsIcon from '@mui/icons-material/DateRangeOutlined';
import GradingScaleIcon from '@mui/icons-material/StraightenOutlined';
import BrandingIcon from '@mui/icons-material/PaletteOutlined';
import OtherIcon from '@mui/icons-material/FolderOutlined';
import RESOURCES from '../resources';
import { PAGE_FEATURES, RESOURCE_FEATURES } from '../features';

/* A page with its own screen. */
const page = (to, label, Icon, roles) => ({ to, label, Icon, roles, feature: PAGE_FEATURES[to] });

/* A page generated from resources.js, which owns its name and who may see it. */
const resource = (key, Icon) => {
  const r = RESOURCES.find((x) => x.key === key);
  return { to: `/r/${key}`, label: r.label, Icon, roles: r.roles, feature: RESOURCE_FEATURES[key] };
};

const GROUPS = [
  { items: [
    page('/platform', 'Platform console', ApartmentIcon, ['super_admin']),
    page('/', 'Dashboard', DashboardIcon, ['admin', 'teacher', 'staff', 'parent', 'learner']),
  ] },
  { title: 'People', items: [
    resource('students', StudentsIcon),
    page('/teachers', 'Teachers', TeachersIcon, ['admin', 'teacher', 'staff']),
    page('/parents', 'Parents', ParentsIcon, ['admin', 'teacher', 'staff']),
    resource('users', UsersIcon),
  ] },
  { title: 'Classes', items: [
    resource('classes', ClassesIcon),
    resource('learning-areas', LearningAreasIcon),
    resource('timetables', TimetablesIcon),
    page('/attendance', 'Attendance', AttendanceIcon, ['admin', 'teacher']),
  ] },
  { title: 'Teaching', items: [
    resource('assignments', AssignmentsIcon),
    resource('schemes', SchemesIcon),
    resource('lesson-plans', LessonPlansIcon),
    resource('notes', NotesIcon),
    resource('resources', ResourcesIcon),
  ] },
  { title: 'Results', items: [
    resource('assessments', AssessmentsIcon),
    page('/markbook', 'Markbook', MarkbookIcon, ['admin', 'teacher']),
    page('/merit-list', 'Merit list', MeritListIcon, ['admin', 'teacher']),
    page('/report-cards', 'Report cards', ReportCardsIcon, ['admin', 'teacher', 'parent', 'learner']),
    page('/progress', 'My progress', ProgressIcon, ['parent', 'learner']),
  ] },
  { title: 'Communication', items: [
    page('/messages', 'Messages', MessagesIcon, ['admin', 'teacher', 'staff', 'parent', 'learner']),
    page('/notices', 'Notices', NoticesIcon, ['admin']),
    resource('announcements', AnnouncementsIcon),
    resource('notifications', NotificationsLogIcon),
  ] },
  { title: 'Administration', items: [
    page('/fees', 'Fees', FeesIcon, ['admin', 'staff']),
    resource('academic-periods', AcademicPeriodsIcon),
    resource('grading-scales', GradingScaleIcon),
    page('/branding', 'School branding', BrandingIcon, ['admin']),
  ] },
];

/* A page added to resources.js but not placed above still gets a menu item. */
const placed = new Set(GROUPS.flatMap((g) => g.items.map((i) => i.to)));
const unplaced = RESOURCES.filter((r) => !placed.has(`/r/${r.key}`)).map((r) => resource(r.key, OtherIcon));
if (unplaced.length) GROUPS.push({ title: 'Other', items: unplaced });

/** The menu this person sees: their role's pages, minus switched-off features. */
export function navigationFor(role, enabled) {
  return GROUPS
    .map((g) => ({
      ...g,
      items: g.items
        .filter((i) => i.roles.includes(role) && enabled(i.feature))
        .map((i) => (i.to === '/progress' && role === 'parent' ? { ...i, label: 'Progress' } : i)),
    }))
    .filter((g) => g.items.length);
}
