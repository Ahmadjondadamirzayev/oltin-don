import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Upload } from 'lucide-react';
import { api } from '../api';
import { formatPrice, t } from '../i18n';
import { ErrorState, Loader } from '../components/States';
import { AdminField, AdminModal, showError, useAdminUI } from './AdminUI';

const emptyItem = () => ({
  name: '', categoryId: '', description: '', price: '', image: '',
  tags: [], popular: false, available: true, hidden: false, sortOrder: 0,
});
const emptyCategory = () => ({ name: '', slug: '', description: '', sortOrder: 0 });
const tagOptions = [
  { key: 'vegan', label: 'menu.tagVegan' },
  { key: 'new', label: 'menu.tagNew' },
  { key: 'popular', label: 'menu.tagPopular' },
];

export default function MenuAdmin() {
  const { notify, confirm } = useAdminUI();
  const [tab, setTab] = useState('items');
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [itemOpen, setItemOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [itemForm, setItemForm] = useState(emptyItem());
  const [categoryForm, setCategoryForm] = useState(emptyCategory());
  const [editingItem, setEditingItem] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [itemData, categoryData] = await Promise.all([
        api.get('/admin/menu/items'), api.get('/admin/menu/categories'),
      ]);
      setItems(itemData);
      setCategories(categoryData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openItem = (item) => {
    setEditingItem(item || null);
    setItemForm(item ? {
      ...item,
      categoryId: item.category_id,
      tags: Array.isArray(item.tags) ? item.tags : [],
      popular: Boolean(item.popular),
      available: Boolean(item.available),
      hidden: Boolean(item.hidden),
      sortOrder: item.sort_order || 0,
    } : { ...emptyItem(), categoryId: categories[0]?.id || '' });
    setItemOpen(true);
  };

  const openCategory = (category) => {
    setEditingCategory(category || null);
    setCategoryForm(category ? {
      name: category.name, slug: category.slug,
      description: category.description, sortOrder: category.sort_order || 0,
    } : emptyCategory());
    setCategoryOpen(true);
  };

  const saveItem = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        name: itemForm.name,
        categoryId: Number(itemForm.categoryId),
        description: itemForm.description,
        price: Number(itemForm.price),
        image: itemForm.image,
        tags: itemForm.tags,
        popular: itemForm.popular,
        available: itemForm.available,
        hidden: itemForm.hidden,
        sortOrder: Number(itemForm.sortOrder) || 0,
      };
      if (editingItem) await api.put(`/admin/menu/items/${editingItem.id}`, payload);
      else await api.post('/admin/menu/items', payload);
      notify(t('notify.saved'));
      setItemOpen(false);
      await load();
    } catch (err) {
      showError(notify, err);
    }
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    try {
      if (editingCategory) await api.put(`/admin/menu/categories/${editingCategory.id}`, categoryForm);
      else await api.post('/admin/menu/categories', categoryForm);
      notify(t('notify.saved'));
      setCategoryOpen(false);
      await load();
    } catch (err) {
      showError(notify, err);
    }
  };

  const deleteItem = async (item) => {
    if (!(await confirm(t('admin.menu.deleteItemConfirm', { name: item.name })))) return;
    try {
      await api.delete(`/admin/menu/items/${item.id}`);
      notify(t('notify.deleted'));
      load();
    } catch (err) {
      showError(notify, err);
    }
  };

  const deleteCategory = async (category) => {
    if (!(await confirm(t('admin.menu.deleteCategoryConfirm', { name: category.name })))) return;
    try {
      await api.delete(`/admin/menu/categories/${category.id}`);
      notify(t('notify.deleted'));
      load();
    } catch (err) {
      showError(notify, err);
    }
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('image', file);
      const result = await api.upload('/admin/upload', data);
      setItemForm((current) => ({ ...current, image: result.image }));
      notify(t('notify.uploaded'));
    } catch (err) {
      showError(notify, err);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const toggleTag = (key) =>
    setItemForm((current) => ({
      ...current,
      tags: current.tags.includes(key)
        ? current.tags.filter((tag) => tag !== key)
        : [...current.tags, key],
    }));

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.menu.title')}</h1><p>{t('admin.menu.subtitle')}</p></div>
        <div className="admin-page-actions">
          {tab === 'items' ? (
            <button className="admin-btn admin-btn--primary" onClick={() => openItem(null)}><Plus size={16} /> {t('admin.menu.newItem')}</button>
          ) : (
            <button className="admin-btn admin-btn--primary" onClick={() => openCategory(null)}><Plus size={16} /> {t('admin.menu.newCategory')}</button>
          )}
        </div>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'items' ? 'is-active' : ''} onClick={() => setTab('items')}>{t('admin.menu.tabItems')}</button>
        <button className={tab === 'categories' ? 'is-active' : ''} onClick={() => setTab('categories')}>{t('admin.menu.tabCategories')}</button>
      </div>

      {tab === 'items' ? (
        <section className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.menu.table.item')}</th>
                  <th>{t('admin.menu.table.category')}</th>
                  <th>{t('admin.menu.table.price')}</th>
                  <th>{t('admin.menu.table.status')}</th>
                  <th>{t('admin.menu.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-cell-with-image">
                        {item.image && <img src={item.image} alt="" loading="lazy" />}
                        <div><strong>{item.name}</strong><small>{item.description?.slice(0, 60)}…</small></div>
                      </div>
                    </td>
                    <td>{item.category_name}</td>
                    <td>{formatPrice(item.price)}</td>
                    <td>
                      <div className="admin-badge-group">
                        {item.popular && <span className="admin-badge admin-badge--confirmed">{t('admin.menu.popular')}</span>}
                        {!item.available && <span className="admin-badge admin-badge--cancelled">{t('admin.menu.unavailable')}</span>}
                        {item.hidden && <span className="admin-badge admin-badge--pending">{t('admin.menu.hidden')}</span>}
                        {item.available && !item.hidden && !item.popular && <span className="admin-badge">{t('admin.menu.visible')}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" onClick={() => openItem(item)} aria-label={t('actions.edit')}><Edit2 size={16} /></button>
                        <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => deleteItem(item)} aria-label={t('actions.delete')}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && <p className="admin-empty">{t('admin.menu.empty')}</p>}
          </div>
        </section>
      ) : (
        <section className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.menu.categoryTable.name')}</th>
                  <th>{t('admin.menu.categoryTable.slug')}</th>
                  <th>{t('admin.menu.categoryTable.description')}</th>
                  <th>{t('admin.menu.categoryTable.count')}</th>
                  <th>{t('admin.menu.categoryTable.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td><strong>{category.name}</strong></td>
                    <td><code>{category.slug}</code></td>
                    <td>{category.description}</td>
                    <td>{category.item_count}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" onClick={() => openCategory(category)} aria-label={t('actions.edit')}><Edit2 size={16} /></button>
                        <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => deleteCategory(category)} aria-label={t('actions.delete')}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!categories.length && <p className="admin-empty">{t('admin.menu.empty')}</p>}
          </div>
        </section>
      )}

      {itemOpen && (
        <AdminModal title={editingItem ? t('admin.menu.editItem') : t('admin.menu.newItem')} onClose={() => setItemOpen(false)} wide>
          <form className="admin-form" onSubmit={saveItem}>
            <div className="admin-form-row">
              <AdminField label={t('admin.menu.fields.name')}>
                <input required value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} />
              </AdminField>
              <AdminField label={t('admin.menu.fields.category')}>
                <select required value={itemForm.categoryId} onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}>
                  <option value="">{t('actions.select')}</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </AdminField>
            </div>

            <AdminField label={t('admin.menu.fields.description')}>
              <textarea rows="3" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
            </AdminField>

            <div className="admin-form-row">
              <AdminField label={t('admin.menu.fields.price')}>
                <input type="number" min="0" step="1000" required value={itemForm.price} onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} />
              </AdminField>
              <AdminField label={t('admin.menu.fields.sortOrder')}>
                <input type="number" value={itemForm.sortOrder} onChange={(e) => setItemForm({ ...itemForm, sortOrder: e.target.value })} />
              </AdminField>
            </div>

            <AdminField label={t('admin.menu.fields.imageUrl')}>
              <input value={itemForm.image} onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })} placeholder="https://…" />
            </AdminField>
            <div className="admin-upload-row">
              <label className="admin-btn admin-btn--ghost">
                <Upload size={16} /> {uploading ? t('states.loading') : t('admin.menu.fields.upload')}
                <input type="file" accept="image/*" hidden onChange={uploadImage} />
              </label>
              {itemForm.image && <img className="admin-image-preview" src={itemForm.image} alt="" />}
            </div>

            <AdminField label={t('admin.menu.fields.tags')}>
              <div className="admin-check-group">
                {tagOptions.map(({ key, label }) => (
                  <label key={key} className="admin-check">
                    <input type="checkbox" checked={itemForm.tags.includes(key)} onChange={() => toggleTag(key)} />
                    {t(label)}
                  </label>
                ))}
              </div>
            </AdminField>

            <div className="admin-check-group">
              <label className="admin-check">
                <input type="checkbox" checked={itemForm.popular} onChange={(e) => setItemForm({ ...itemForm, popular: e.target.checked })} />
                {t('admin.menu.fields.popular')}
              </label>
              <label className="admin-check">
                <input type="checkbox" checked={itemForm.available} onChange={(e) => setItemForm({ ...itemForm, available: e.target.checked })} />
                {t('admin.menu.fields.available')}
              </label>
              <label className="admin-check">
                <input type="checkbox" checked={itemForm.hidden} onChange={(e) => setItemForm({ ...itemForm, hidden: e.target.checked })} />
                {t('admin.menu.fields.hidden')}
              </label>
            </div>

            <div className="admin-modal__actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setItemOpen(false)}>{t('actions.cancel')}</button>
              <button type="submit" className="admin-btn admin-btn--primary">{t('actions.save')}</button>
            </div>
          </form>
        </AdminModal>
      )}

      {categoryOpen && (
        <AdminModal title={editingCategory ? t('admin.menu.editCategory') : t('admin.menu.newCategory')} onClose={() => setCategoryOpen(false)}>
          <form className="admin-form" onSubmit={saveCategory}>
            <AdminField label={t('admin.menu.fields.name')}>
              <input required value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} />
            </AdminField>
            <AdminField label={t('admin.menu.fields.slug')}>
              <input value={categoryForm.slug} onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })} placeholder="issiq-qahva" />
            </AdminField>
            <AdminField label={t('admin.menu.fields.description')}>
              <input value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} />
            </AdminField>
            <AdminField label={t('admin.menu.fields.sortOrder')}>
              <input type="number" value={categoryForm.sortOrder} onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: e.target.value })} />
            </AdminField>
            <div className="admin-modal__actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setCategoryOpen(false)}>{t('actions.cancel')}</button>
              <button type="submit" className="admin-btn admin-btn--primary">{t('actions.save')}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
