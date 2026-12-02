import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { ChatApiService } from './chat-api.service';
import { ChatMessage, Conversation } from './chat.model';

@Component({
    selector: 'app-chat-page',
    standalone: true,
    imports: [CommonModule, DatePipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Messagerie</h1>
            <p class="mb-0 mt-2 text-muted-color">Échange avec l’autre membre après confirmation d’une réservation.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (loadingConversations) {
                <p class="mt-6 text-muted-color">Chargement des conversations…</p>
            } @else if (conversations.length === 0) {
                <div class="mt-6 rounded-border border border-surface p-8 text-center">
                    <i class="pi pi-comments text-3xl text-primary"></i>
                    <p class="mb-0 mt-3 text-muted-color">Aucune conversation disponible. Une réservation acceptée apparaîtra ici.</p>
                </div>
            } @else {
                <div class="mt-6 grid grid-cols-12 gap-4">
                    <aside class="col-span-12 space-y-2 lg:col-span-4">
                        @for (conversation of conversations; track conversation.bookingId) {
                            <button type="button" class="w-full rounded-border border border-surface p-4 text-left transition-colors hover:bg-surface-100" [class.bg-primary/10]="selected?.bookingId === conversation.bookingId" (click)="selectConversation(conversation)">
                                <span class="block font-semibold">{{ conversation.otherUserName }}</span>
                                <span class="mt-1 block text-sm text-muted-color">{{ conversation.departure }} → {{ conversation.destination }}</span>
                                <span class="mt-1 block text-xs text-muted-color">{{ conversation.departureAt | date:'short' }}</span>
                            </button>
                        }
                    </aside>
                    <div class="col-span-12 flex min-h-[28rem] flex-col rounded-border border border-surface lg:col-span-8">
                        @if (selected) {
                            <div class="border-b border-surface p-4">
                                <h2 class="m-0 text-lg font-semibold">{{ selected.otherUserName }}</h2>
                                <p class="mb-0 mt-1 text-sm text-muted-color">{{ selected.departure }} → {{ selected.destination }}</p>
                            </div>
                            <div class="flex-1 space-y-3 overflow-y-auto p-4">
                                @if (loadingMessages) { <p class="text-center text-muted-color">Chargement des messages…</p> }
                                @else if (messages.length === 0) { <p class="mt-12 text-center text-muted-color">Commence la conversation avec un premier message.</p> }
                                @for (message of messages; track message.id) {
                                    <div class="flex" [class.justify-end]="message.senderId === auth.user()?.id">
                                        <article class="max-w-[85%] rounded-border bg-surface-100 px-4 py-3 dark:bg-surface-800" [class.bg-primary/10]="message.senderId === auth.user()?.id">
                                            <p class="m-0 whitespace-pre-wrap">{{ message.content }}</p>
                                            <small class="mt-2 block text-right text-muted-color">{{ message.senderId === auth.user()?.id ? 'Vous' : message.senderName }} · {{ message.createdAt | date:'short' }}</small>
                                        </article>
                                    </div>
                                }
                            </div>
                            <form (ngSubmit)="sendMessage()" class="flex items-end gap-3 border-t border-surface p-4">
                                <label class="flex-1">Message
                                    <textarea class="mt-2 w-full resize-y rounded-border border border-surface p-3" name="message" [(ngModel)]="draft" maxlength="2000" rows="2" placeholder="Écris ton message…" required></textarea>
                                </label>
                                <p-button type="submit" label="Envoyer" icon="pi pi-send" [loading]="sending" [disabled]="!draft.trim() || sending" />
                            </form>
                        }
                    </div>
                </div>
            }
        </section>
    `
})
export class ChatPage implements OnInit {
    readonly auth = inject(AuthSessionService);
    private readonly api = inject(ChatApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    conversations: Conversation[] = [];
    selected: Conversation | null = null;
    messages: ChatMessage[] = [];
    draft = '';
    loadingConversations = false;
    loadingMessages = false;
    sending = false;
    errorMessage = '';

    ngOnInit(): void {
        this.loadingConversations = true;
        this.api.conversations().subscribe({
            next: (conversations) => {
                this.conversations = conversations;
                this.loadingConversations = false;
                if (conversations.length) this.selectConversation(conversations[0]);
                this.changeDetector.markForCheck();
            },
            error: (error) => {
                this.errorMessage = error?.error?.detail ?? 'Impossible de charger les conversations.';
                this.loadingConversations = false;
                this.changeDetector.markForCheck();
            }
        });
    }

    selectConversation(conversation: Conversation): void {
        this.selected = conversation;
        this.messages = [];
        this.loadingMessages = true;
        this.api.messages(conversation.bookingId).subscribe({
            next: (messages) => { this.messages = messages; this.loadingMessages = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les messages.'; this.loadingMessages = false; this.changeDetector.markForCheck(); }
        });
    }

    sendMessage(): void {
        const conversation = this.selected;
        const content = this.draft.trim();
        if (!conversation || !content || this.sending) return;
        this.sending = true;
        this.errorMessage = '';
        this.api.send(conversation.bookingId, content).subscribe({
            next: (message) => { this.messages = [...this.messages, message]; this.draft = ''; this.sending = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible d’envoyer le message.'; this.sending = false; this.changeDetector.markForCheck(); }
        });
    }
}
