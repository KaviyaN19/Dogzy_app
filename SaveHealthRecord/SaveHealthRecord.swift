import SwiftUI
import UIKit

struct HealthRecordsView: View {

    var showBackButton: Bool = false
    @EnvironmentObject var userSession: UserSession
    @StateObject private var vm = HealthRecordsViewModel()
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                VStack(spacing: 14) {
                    LiquidGlassSectionHeader(
                        title: "Health Records",
                        subtitle: "Saved AI skin reports & history",
                        showBack: showBackButton,
                        onBack: { dismiss() }
                    )
                    .padding(.horizontal, 18)
                    .padding(.top, 14)

                    Group {
                        if vm.isLoading {
                            Spacer()
                            VStack(spacing: 12) {
                                ProgressView()
                                    .tint(LiquidTheme.accentPurple)
                                Text("Loading Health Records...")
                                    .font(.system(size: 13, weight: .medium))
                                    .foregroundColor(.secondary)
                            }
                            .padding(24)
                            .liquidGlassCard(cornerRadius: 22, tint: .white, tintOpacity: 0.48)
                            Spacer()
                        } else if let error = vm.errorMessage {
                            Spacer()
                            Text(error)
                                .foregroundColor(LiquidTheme.accentPink)
                                .font(.system(size: 14, weight: .medium))
                                .padding(18)
                                .liquidGlassCard(cornerRadius: 20, tint: LiquidTheme.accentPink, tintOpacity: 0.12)
                                .padding(.horizontal, 20)
                            Spacer()
                        } else if vm.records.isEmpty {
                            Spacer()
                            VStack(spacing: 12) {
                                Image(systemName: "folder.badge.questionmark")
                                    .font(.system(size: 38))
                                    .foregroundColor(LiquidTheme.accentPurple)
                                Text("No health records found")
                                    .font(.system(size: 17, weight: .bold, design: .rounded))
                                    .foregroundColor(.primary)
                                Text("Run an AI skin scan and save the report to see it here.")
                                    .font(.system(size: 12))
                                    .foregroundColor(.secondary)
                                    .multilineTextAlignment(.center)
                            }
                            .padding(26)
                            .liquidGlassCard(cornerRadius: 26, tint: .white, tintOpacity: 0.48)
                            .padding(.horizontal, 24)
                            Spacer()
                        } else {
                            ScrollView(showsIndicators: false) {
                                VStack(spacing: 14) {
                                    ForEach(vm.records) { record in
                                        NavigationLink {
                                            SaveHealthRecordView(
                                                record: record,
                                                onDelete: {
                                                    vm.records.removeAll {
                                                        $0.id == record.id
                                                    }
                                                }
                                            )
                                        } label: {
                                            recordCard(record)
                                        }
                                        .buttonStyle(.plain)
                                    }
                                }
                                .padding(.horizontal, 18)
                                .padding(.top, 4)
                                .padding(.bottom, 92)
                            }
                        }
                    }
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
            .task {
                await vm.fetchRecords(email: userSession.email)
            }
        }
    }

    private func recordCard(_ record: HealthRecord) -> some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 6) {
                Text(record.diseaseName)
                    .font(.system(size: 18, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)

                HStack(spacing: 6) {
                    Image(systemName: "calendar")
                        .font(.system(size: 11))
                    Text(formattedDate(record.date))
                        .font(.system(size: 12, weight: .medium))
                }
                .foregroundColor(.secondary)
            }

            Spacer()

            Text(String(format: "%.0f%%", record.likelihood))
                .font(.system(size: 14, weight: .bold, design: .rounded))
                .foregroundColor(LiquidTheme.accentPurple)
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .liquidGlassCapsule(tint: LiquidTheme.accentPurple, tintOpacity: 0.14, interactive: false)

            Image(systemName: "chevron.right")
                .font(.system(size: 12, weight: .semibold))
                .foregroundColor(.secondary)
        }
        .padding(16)
        .liquidGlassCard(cornerRadius: 22, tint: .white, tintOpacity: 0.48, interactive: true)
    }

    private func formattedDate(_ date: Date) -> String {
        let f = DateFormatter()
        f.dateStyle = .medium
        return f.string(from: date)
    }
}

struct SaveHealthRecordView: View {

    let record: HealthRecord
    let onDelete: () -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var showDeleteAlert = false

    var body: some View {
        ZStack {
            LiquidGlassBackground()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 16) {
                    HStack {
                        LiquidGlassBackButton { dismiss() }
                        Text("Health Report")
                            .font(.system(size: 20, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)
                            .padding(.leading, 4)
                        Spacer()
                        Button {
                            showDeleteAlert = true
                        } label: {
                            Image(systemName: "trash.fill")
                                .font(.system(size: 15, weight: .semibold))
                                .foregroundColor(LiquidTheme.accentPink)
                                .frame(width: 40, height: 40)
                                .liquidGlassCapsule(tint: LiquidTheme.accentPink, tintOpacity: 0.14, interactive: true)
                        }
                        .buttonStyle(.plain)
                    }
                    .padding(.top, 8)

                    infoCard(title: "Disease", value: record.diseaseName)

                    infoCard(
                        title: "Likelihood",
                        value: String(format: "%.2f%%", record.likelihood),
                        valueColor: LiquidTheme.accentPurple
                    )

                    infoCard(title: "Date", value: formattedDate(record.date))

                    sectionCard(title: "Symptoms", items: record.symptoms)
                    sectionCard(title: "Precautions", items: record.precautions)
                }
                .padding(.horizontal, 18)
                .padding(.bottom, 34)
            }
        }
        .preferredColorScheme(.light)
        .navigationBarBackButtonHidden(true)
        .alert("Delete Health Record?", isPresented: $showDeleteAlert) {
            Button("Delete", role: .destructive) {
                onDelete()
                dismiss()
            }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("This action cannot be undone.")
        }
    }

    private func infoCard(
        title: String,
        value: String,
        valueColor: Color = .primary
    ) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.caption)
                .foregroundColor(.secondary)

            Text(value)
                .font(.system(size: 18, weight: .bold, design: .rounded))
                .foregroundColor(valueColor)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .liquidGlassCard(cornerRadius: 20, tint: .white, tintOpacity: 0.48)
    }

    private func sectionCard(title: String, items: [String]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(title)
                .font(.system(size: 17, weight: .bold, design: .rounded))
                .foregroundColor(.primary)

            ForEach(items, id: \.self) { item in
                HStack(alignment: .top, spacing: 8) {
                    Circle()
                        .fill(LiquidTheme.accentPurple)
                        .frame(width: 6, height: 6)
                        .padding(.top, 6)
                    Text(item)
                        .font(.system(size: 14))
                        .foregroundColor(.primary.opacity(0.85))
                }
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .liquidGlassCard(cornerRadius: 22, tint: .white, tintOpacity: 0.48)
    }

    private func formattedDate(_ date: Date) -> String {
        let f = DateFormatter()
        f.dateStyle = .medium
        return f.string(from: date)
    }
}

struct HealthRecord: Identifiable {
    let id = UUID()
    let diseaseName: String
    let likelihood: Double
    let date: Date
    let symptoms: [String]
    let precautions: [String]
}
