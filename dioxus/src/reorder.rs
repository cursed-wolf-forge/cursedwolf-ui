use crate::{Reorder, SortableItem};

impl Reorder {
    /// Changes nothing when either item is no longer there.
    pub fn apply(&self, items: &mut Vec<SortableItem>) {
        let position = |id: &str| items.iter().position(|item| item.id == id);
        let Some(from) = position(&self.item_id) else {
            return;
        };
        let to = match &self.before_id {
            None => items.len(),
            Some(id) => match position(id) {
                Some(at) => at,
                None => return,
            },
        };
        let item = items.remove(from);
        items.insert(if to > from { to - 1 } else { to }, item);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn moved(item_id: &str, before_id: Option<&str>) -> String {
        let mut items: Vec<SortableItem> =
            ["a", "b", "c"].map(|id| SortableItem::new(id, id)).into();
        Reorder {
            item_id: item_id.to_string(),
            before_id: before_id.map(str::to_string),
        }
        .apply(&mut items);
        items.into_iter().map(|item| item.id).collect()
    }

    #[test]
    fn moves_either_way_and_to_the_end() {
        assert_eq!(moved("c", Some("a")), "cab");
        assert_eq!(moved("a", Some("c")), "bac");
        assert_eq!(moved("a", None), "bca");
    }

    #[test]
    fn a_missing_item_changes_nothing() {
        assert_eq!(moved("x", Some("a")), "abc");
        assert_eq!(moved("a", Some("x")), "abc");
    }
}
