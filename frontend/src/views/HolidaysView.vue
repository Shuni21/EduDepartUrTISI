<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageFrame from '@/components/PageFrame.vue'
import { useAuthStore } from '@/stores/auth'
import { useConfirmDialogStore } from '@/stores/confirmDialog'
import { hasScheduleManageAccess } from '@/utils/educationDepartmentAccess'
import { getErrorRoute } from '@/config/errorPages'
import { fetchHolidays, type ScheduleHoliday } from '@/api/schedule'
import {
  createHoliday,
  deleteHoliday,
  getScheduleAdminErrorMessage,
  updateHoliday,
} from '@/api/scheduleAdmin'

const router = useRouter()
const authStore = useAuthStore()
const confirmDialog = useConfirmDialogStore()

const holidays = ref<ScheduleHoliday[]>([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const deletingCode = ref<string | null>(null)
const loadError = ref<string | null>(null)
const formError = ref<string | null>(null)
const submitMessage = ref<string | null>(null)

const dateInput = ref('')
const endDateInput = ref('')
const nameInput = ref('')
const editingCode = ref<string | null>(null)

const isEditing = computed(() => editingCode.value !== null)

const sortedHolidays = computed(() =>
  [...holidays.value].sort((left, right) => left.code.localeCompare(right.code)),
)

const goBack = () => router.push({ name: 'home' })

const codeToDisplay = (code: string): string => {
  const [month, day] = code.split('-')

  if (!month || !day) {
    return code
  }

  return `${day}.${month}`
}

const holidayDateLabel = (holiday: ScheduleHoliday): string => {
  const start = codeToDisplay(holiday.code)

  if (!holiday.endCode || holiday.endCode === holiday.code) {
    return start
  }

  return `${start} – ${codeToDisplay(holiday.endCode)}`
}

const parseDateInput = (value: string): string | null => {
  const trimmed = value.trim()
  const match = trimmed.match(/^(\d{1,2})[.\-/\s](\d{1,2})$/)

  if (!match) {
    return null
  }

  const day = Number(match[1])
  const month = Number(match[2])

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null
  }

  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

const resetForm = () => {
  dateInput.value = ''
  endDateInput.value = ''
  nameInput.value = ''
  editingCode.value = null
  formError.value = null
}

const loadHolidays = async () => {
  isLoading.value = true
  loadError.value = null

  try {
    holidays.value = await fetchHolidays()
  } catch (error) {
    loadError.value = getScheduleAdminErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}

const startEdit = (holiday: ScheduleHoliday) => {
  if (holiday.isSystem) {
    return
  }

  editingCode.value = holiday.code
  dateInput.value = codeToDisplay(holiday.code)
  endDateInput.value = holiday.endCode ? codeToDisplay(holiday.endCode) : ''
  nameInput.value = holiday.name
  formError.value = null
  submitMessage.value = null
}

const handleSubmit = async () => {
  if (isSubmitting.value) {
    return
  }

  formError.value = null
  submitMessage.value = null

  const name = nameInput.value.trim()

  if (!name) {
    formError.value = 'Укажите название праздника'
    return
  }

  isSubmitting.value = true

  try {
    const trimmedEnd = endDateInput.value.trim()
    const endCode = trimmedEnd ? parseDateInput(trimmedEnd) : null

    if (trimmedEnd && !endCode) {
      formError.value = 'Дата окончания должна быть в формате ДД.ММ'
      isSubmitting.value = false
      return
    }

    if (editingCode.value) {
      holidays.value = await updateHoliday(editingCode.value, name, endCode)
      submitMessage.value = 'Праздник обновлён'
    } else {
      const code = parseDateInput(dateInput.value)

      if (!code) {
        formError.value = 'Укажите дату в формате ДД.ММ (например, 09.05)'
        isSubmitting.value = false
        return
      }

      holidays.value = await createHoliday(code, name, endCode)
      submitMessage.value = 'Праздник добавлен'
    }

    resetForm()
  } catch (error) {
    formError.value = getScheduleAdminErrorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}

const handleDelete = async (holiday: ScheduleHoliday) => {
  if (holiday.isSystem || deletingCode.value) {
    return
  }

  const confirmed = await confirmDialog.confirm({
    message: `Удалить праздник «${holiday.name}» (${holidayDateLabel(holiday)})?`,
    confirmText: 'Удалить',
    variant: 'danger',
  })

  if (!confirmed) {
    return
  }

  deletingCode.value = holiday.code

  try {
    holidays.value = await deleteHoliday(holiday.code)

    if (editingCode.value === holiday.code) {
      resetForm()
    }

    submitMessage.value = 'Праздник удалён'
  } catch (error) {
    await confirmDialog.alert(getScheduleAdminErrorMessage(error))
  } finally {
    deletingCode.value = null
  }
}

onMounted(() => {
  if (!authStore.isAuthenticated || !hasScheduleManageAccess(authStore.currentUser)) {
    void router.push(getErrorRoute('403'))
    return
  }

  void loadHolidays()
})
</script>

<template>
  <PageFrame>
    <section class="admin-edit-page holidays-page">
      <div class="admin-card">
        <div class="card-header">
          <button class="back-btn" type="button" @click="goBack" aria-label="Назад">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 18L9 12L15 6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <h1 class="card-title">Праздники</h1>
        </div>

        <p class="card-subtitle">
          Исходные праздники заданы по закону и повторяются каждый год — их нельзя изменить или удалить.
          Можно добавить собственный праздник или диапазон дат (например, с 23.05 по 30.05); он тоже будет
          повторяться каждый год.
        </p>

        <div v-if="submitMessage" class="submit-message success">
          <p>{{ submitMessage }}</p>
        </div>

        <div v-if="loadError" class="submit-message error">
          <p>{{ loadError }}</p>
        </div>

        <form class="user-form" @submit.prevent="handleSubmit">
          <div class="form-section">
            <h2 class="section-title">
              {{ isEditing ? 'Изменение праздника' : 'Новый праздник' }}
            </h2>

            <div class="form-row">
              <div class="form-group">
                <label for="holiday-date" class="form-label">
                  Дата начала (ДД.ММ) <span class="required">*</span>
                </label>
                <input
                  id="holiday-date"
                  v-model="dateInput"
                  class="form-input"
                  type="text"
                  inputmode="numeric"
                  placeholder="23.05"
                  :disabled="isEditing || isSubmitting"
                />
              </div>

              <div class="form-group">
                <label for="holiday-end-date" class="form-label">
                  Дата окончания (ДД.ММ)
                </label>
                <input
                  id="holiday-end-date"
                  v-model="endDateInput"
                  class="form-input"
                  type="text"
                  inputmode="numeric"
                  placeholder="30.05 — необязательно"
                  :disabled="isSubmitting"
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group full-width">
                <label for="holiday-name" class="form-label">
                  Название <span class="required">*</span>
                </label>
                <input
                  id="holiday-name"
                  v-model="nameInput"
                  class="form-input"
                  type="text"
                  placeholder="Праздничные дни"
                  :disabled="isSubmitting"
                />
              </div>
            </div>

            <p v-if="formError" class="error-message">{{ formError }}</p>

            <div class="form-actions">
              <button
                v-if="isEditing"
                class="btn btn-secondary"
                type="button"
                :disabled="isSubmitting"
                @click="resetForm"
              >
                Отмена
              </button>
              <button class="btn btn-primary" type="submit" :disabled="isSubmitting">
                {{ isEditing ? 'Сохранить' : 'Добавить' }}
              </button>
            </div>
          </div>
        </form>

        <div class="holidays-table users-table">
          <div class="table-header">
            <span>Дата</span>
            <span>Название</span>
            <span>Тип</span>
            <span>Действия</span>
          </div>

          <div v-if="isLoading" class="holidays-empty">Загрузка…</div>

          <div v-else-if="sortedHolidays.length === 0" class="holidays-empty">
            Праздники не найдены
          </div>

          <template v-else>
            <div
              v-for="holiday in sortedHolidays"
              :key="holiday.code"
              class="table-row"
            >
              <span>{{ holidayDateLabel(holiday) }}</span>
              <span>{{ holiday.name }}</span>
              <span>
                <span v-if="holiday.isSystem" class="holiday-badge">Исходный</span>
                <span v-else class="holiday-badge holiday-badge--custom">Свой</span>
              </span>
              <span class="holiday-actions">
                <template v-if="!holiday.isSystem">
                  <button
                    type="button"
                    class="holiday-link"
                    :disabled="isSubmitting"
                    @click="startEdit(holiday)"
                  >
                    Изменить
                  </button>
                  <button
                    type="button"
                    class="holiday-link holiday-link--danger"
                    :disabled="deletingCode === holiday.code"
                    @click="handleDelete(holiday)"
                  >
                    Удалить
                  </button>
                </template>
                <span v-else class="holiday-lock">Не изменяется</span>
              </span>
            </div>
          </template>
        </div>
      </div>
    </section>
  </PageFrame>
</template>

<style scoped>
.holidays-table .table-header,
.holidays-table .table-row {
  grid-template-columns: 110px 1fr 130px 220px;
}

.holidays-empty {
  @apply py-[24px] px-[18px] text-center text-[14px] text-[#5f6975] dark:text-[#9aa3ad] bg-white dark:bg-[#252a31] border border-[#d7e0e9] dark:border-[#3a424d] rounded-[10px];
}

.holiday-badge {
  @apply inline-flex items-center py-[2px] px-[10px] rounded-full text-[12px] font-semibold bg-[rgba(78,163,215,0.18)] text-[#2f7ca8] dark:text-[#8fc9ea];
}

.holiday-badge--custom {
  @apply bg-[rgba(46,204,113,0.18)] text-[#1f8b4c] dark:text-[#7dcea0];
}

.holiday-actions {
  @apply flex items-center gap-[14px];
}

.holiday-link {
  @apply p-0 border-0 bg-transparent text-[#2f7ca8] dark:text-[#8fc9ea] text-[14px] font-medium cursor-pointer transition-opacity duration-[200ms];
}

.holiday-link:hover:not(:disabled) {
  @apply opacity-70;
}

.holiday-link:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.holiday-link--danger {
  @apply text-[#e74c3c] dark:text-[#f1948a];
}

.holiday-lock {
  @apply text-[13px] text-[#8a94a0] dark:text-[#7f8894];
}

@media (max-width: 720px) {
  .holidays-table .table-header {
    display: none;
  }

  .holidays-table .table-row {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
