import { db } from "../firebase";
import { ref, set, push, get, child, update, remove } from "firebase/database";
import { normalizeProgram } from "./programUtils";
import { normalizeProject } from "./projectUtils";
import type {
    InsertContactMessage,
    InsertNewsletterSubscription,
    InsertDonation,
    BlogPost,
    Program,
    Story,
    ImpactStat,
    Partner,
    Trustee,
    Event,
    Value,
    Project,
    Staff,
    ContactMessage,
    NewsletterSubscription,
    Donation
} from "@shared/schema";

// Generic helper to get list from RTDB
async function getList<T>(path: string): Promise<T[]> {
    const dbRef = ref(db);
    const snapshot = await get(child(dbRef, path));
    if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.values(data);
    } else {
        return [];
    }
}

// Generic Create
async function createItem<T>(path: string, item: any): Promise<T> {
    const itemRef = push(ref(db, path));
    const newItem = { ...item, id: itemRef.key };
    await set(itemRef, newItem);
    return newItem;
}

// Generic Update
async function updateItem<T>(path: string, id: string, data: Partial<T>): Promise<void> {
    const itemRef = ref(db, `${path}/${id}`);
    await update(itemRef, data);
}

// Generic Delete
async function deleteItem(path: string, id: string): Promise<void> {
    const itemRef = ref(db, `${path}/${id}`);
    await remove(itemRef);
}

// Contact
export async function getContactMessages(): Promise<ContactMessage[]> {
    return getList<ContactMessage>('contact_messages');
}
export async function createContactMessage(message: InsertContactMessage) {
    return createItem<ContactMessage>('contact_messages', { ...message, createdAt: new Date().toISOString() });
}

export async function deleteContactMessage(id: string) {
    return deleteItem('contact_messages', id);
}

// Newsletter
export async function getNewsletterSubscriptions(): Promise<NewsletterSubscription[]> {
    return getList<NewsletterSubscription>('newsletter_subscriptions');
}
export async function createNewsletterSubscription(subscription: InsertNewsletterSubscription) {
    // Check if email exists? RTDB doesn't invoke constraints. 
    // For now simplistic push.
    return createItem<NewsletterSubscription>('newsletter_subscriptions', { ...subscription, subscribedAt: new Date().toISOString() });
}

// Donations
export type DonationRecord = Donation & {
    paymentId?: string;
    orderId?: string;
    status?: string;
    paymentMethod?: string;
};

export type CreateDonationInput = InsertDonation & {
    paymentId?: string;
    orderId?: string;
    status?: string;
    paymentMethod?: string;
};

export async function getDonations(): Promise<DonationRecord[]> {
    return getList<DonationRecord>('donations');
}
export async function createDonation(donation: CreateDonationInput): Promise<DonationRecord> {
    return createItem<DonationRecord>('donations', {
        ...donation,
        createdAt: new Date().toISOString(),
    });
}

// Blog
export async function getBlogPosts(): Promise<BlogPost[]> {
    return getList<BlogPost>('blog_posts');
}
export async function createBlogPost(post: any) { // InsertBlogPost but with image separate
    return createItem<BlogPost>('blog_posts', {
        ...post,
        publishedAt: post.publishedAt ?? new Date().toISOString(),
    });
}
export async function updateBlogPost(id: string, post: Partial<BlogPost>) {
    return updateItem<BlogPost>('blog_posts', id, post);
}
export async function deleteBlogPost(id: string) {
    return deleteItem('blog_posts', id);
}

// Programs
export async function getPrograms(): Promise<Program[]> {
    const list = await getList<Program>('programs');
    return list.map(normalizeProgram);
}
export async function createProgram(program: any) {
    return createItem<Program>('programs', normalizeProgram(program));
}
export async function updateProgram(id: string, program: Partial<Program>) {
    return updateItem<Program>('programs', id, program);
}
export async function deleteProgram(id: string) {
    return deleteItem('programs', id);
}

// Projects
export async function getProjects(): Promise<Project[]> {
    const list = await getList<Project>('projects');
    return list.map(normalizeProject);
}
export async function createProject(project: any) {
    return createItem<Project>('projects', normalizeProject(project));
}
export async function updateProject(id: string, project: Partial<Project>) {
    return updateItem<Project>('projects', id, project);
}
export async function deleteProject(id: string) {
    return deleteItem('projects', id);
}

// Stories
export async function getStories(): Promise<Story[]> {
    return getList<Story>('stories');
}
export async function createStory(story: any) {
    return createItem<Story>('stories', story);
}
export async function updateStory(id: string, story: Partial<Story>) {
    return updateItem<Story>('stories', id, story);
}
export async function deleteStory(id: string) {
    return deleteItem('stories', id);
}

// Team (Staff)
export async function getStaff(): Promise<Staff[]> {
    try {
        const list = await getList<Staff>('team');
        if (list.length > 0) return list;
    } catch {
        // Fallback to legacy 'staff' path if readable
    }
    try {
        return await getList<Staff>('staff');
    } catch {
        return [];
    }
}
export async function getTeam(): Promise<Staff[]> {
    return getStaff();
}
export async function createTeamMember(member: any) {
    return createItem<Staff>('team', member);
}
export async function updateTeamMember(id: string, member: Partial<Staff>) {
    return updateItem<Staff>('team', id, member);
}
export async function deleteTeamMember(id: string) {
    return deleteItem('team', id);
}

// Events
export async function getEvents(): Promise<Event[]> {
    return getList<Event>('events');
}
export async function createEvent(event: any) {
    return createItem<Event>('events', event);
}
export async function updateEvent(id: string, event: Partial<Event>) {
    return updateItem<Event>('events', id, event);
}
export async function deleteEvent(id: string) {
    return deleteItem('events', id);
}

// Partners
export async function getPartners(): Promise<Partner[]> {
    return getList<Partner>('partners');
}
export async function createPartner(partner: any) {
    return createItem<Partner>('partners', partner);
}
export async function updatePartner(id: string, partner: Partial<Partner>) {
    return updateItem<Partner>('partners', id, partner);
}
export async function deletePartner(id: string) {
    return deleteItem('partners', id);
}

function normalizeTrustee(trustee: Trustee, index = 0): Trustee {
    const rawCategory = (trustee.category || "").toLowerCase();
    const normalizedCategory = rawCategory.includes("advisory")
        ? "Advisory Board"
        : "Board of Trustees";
    return {
        ...trustee,
        category: normalizedCategory,
        shortIntro: trustee.shortIntro ?? "",
        experience: trustee.experience ?? "",
        image: trustee.image ?? "",
        linkedin: trustee.linkedin ?? "",
        publicationStatus:
            trustee.publicationStatus === "Unpublished" ? "Unpublished" : "Published",
        displayOrder:
            typeof trustee.displayOrder === "number" ? trustee.displayOrder : index,
    };
}

// Trustees
export async function getTrustees(): Promise<Trustee[]> {
    const list = await getList<Trustee>('trustees');
    return list
        .map((item, idx) => normalizeTrustee(item, idx))
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}
export async function createTrustee(trustee: any) {
    return createItem<Trustee>('trustees', normalizeTrustee(trustee));
}
export async function updateTrustee(id: string, trustee: Partial<Trustee>) {
    return updateItem<Trustee>('trustees', id, trustee);
}
export async function deleteTrustee(id: string) {
    return deleteItem('trustees', id);
}

// Impact Stats
export async function getImpactStats(): Promise<ImpactStat[]> {
    return getList<ImpactStat>('impact_stats');
}
export async function createImpactStat(stat: any) {
    return createItem<ImpactStat>('impact_stats', stat);
}
export async function updateImpactStat(id: string, stat: Partial<ImpactStat>) {
    return updateItem<ImpactStat>('impact_stats', id, stat);
}
export async function deleteImpactStat(id: string) {
    return deleteItem('impact_stats', id);
}


// Site Config
export async function getSiteConfig(): Promise<any> {
    const dbRef = ref(db);
    const snapshot = await get(child(dbRef, 'site_config'));
    if (snapshot.exists()) {
        return snapshot.val();
    } else {
        return null;
    }
}
export async function updateSiteConfig(config: any) {
    const dbRef = ref(db, 'site_config');
    await update(dbRef, config);
}


// Seed function to populate DB initially
export async function seedDatabase(data: any) {
    await set(ref(db), data);
}
